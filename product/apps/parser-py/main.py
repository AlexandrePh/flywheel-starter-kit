import asyncio
import json
import logging
import os
import re
import uuid
from datetime import datetime
from typing import Dict, List, Optional, Any

import asyncpg
import redis.asyncio as redis
from jsonschema import validate, ValidationError
from pydantic import BaseModel, Field

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

class OrderLine(BaseModel):
    sku: str
    qty: float
    unit_price: Optional[float] = None
    currency: str = "USD"

class Buyer(BaseModel):
    buyer_id: str
    name: Optional[str] = None

class OrderParsedPayload(BaseModel):
    schema_version: str = "1.0"
    tenant: str
    order_id: str
    buyer: Optional[Buyer] = None
    lines: List[OrderLine]
    notes: Optional[str] = None

class CloudEvent(BaseModel):
    specversion: str = "1.0"
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    source: str
    type: str
    datacontenttype: str = "application/json"
    subject: Optional[str] = None
    time: str = Field(default_factory=lambda: datetime.utcnow().isoformat())
    data: Any

class SimpleParser:
    """Simple deterministic parser for natural language orders"""

    def parse(self, text: str, tenant: str, order_id: str) -> OrderParsedPayload:
        lines = []
        buyer_info = None

        # Parse SKU and quantities (e.g., "3x SKU123", "2 x SKU456", "SKU789 x 5")
        sku_patterns = [
            r'(\d+(?:\.\d+)?)\s*[xX]\s*(SKU\w+)',  # 3x SKU123
            r'(SKU\w+)\s*[xX]\s*(\d+(?:\.\d+)?)',  # SKU123 x 3
            r'(\d+(?:\.\d+)?)\s+(SKU\w+)',         # 3 SKU123
            r'(SKU\w+)\s+(\d+(?:\.\d+)?)',         # SKU123 3
        ]

        text_lower = text.lower()
        text_processed = text

        for pattern in sku_patterns:
            matches = re.finditer(pattern, text, re.IGNORECASE)
            for match in matches:
                groups = match.groups()
                if groups[0].startswith('SKU'):
                    sku = groups[0].upper()
                    qty = float(groups[1])
                else:
                    qty = float(groups[0])
                    sku = groups[1].upper()

                lines.append(OrderLine(sku=sku, qty=qty))
                text_processed = text_processed.replace(match.group(), '')

        # Parse buyer information (e.g., "for buyer 456", "buyer: John Doe")
        buyer_patterns = [
            r'(?:for\s+)?buyer\s+(\d+)',
            r'(?:for\s+)?buyer[:\s]+([A-Za-z\s]+?)(?:\s+\(|$)',
            r'customer\s+(\d+)',
            r'client\s+(\d+)',
        ]

        for pattern in buyer_patterns:
            match = re.search(pattern, text, re.IGNORECASE)
            if match:
                buyer_id = match.group(1).strip()
                buyer_info = Buyer(buyer_id=buyer_id)
                break

        # If no lines found, create a default line
        if not lines:
            lines = [OrderLine(sku="DEFAULT-SKU", qty=1)]

        # Extract any remaining text as notes
        notes = None
        remaining_text = text_processed.strip()
        if remaining_text and len(remaining_text) > 10:
            notes = remaining_text[:200]

        return OrderParsedPayload(
            tenant=tenant,
            order_id=order_id,
            buyer=buyer_info,
            lines=lines,
            notes=notes
        )

class ParserService:
    def __init__(self, db_url: str, redis_url: str):
        self.db_url = db_url
        self.redis_url = redis_url
        self.parser = SimpleParser()
        self.redis_client: Optional[redis.Redis] = None
        self.db_pool: Optional[asyncpg.Pool] = None

    async def connect(self):
        """Initialize database and Redis connections"""
        self.db_pool = await asyncpg.create_pool(self.db_url)
        self.redis_client = await redis.from_url(self.redis_url)
        logger.info("Connected to database and Redis")

    async def disconnect(self):
        """Clean up connections"""
        if self.db_pool:
            await self.db_pool.close()
        if self.redis_client:
            await self.redis_client.close()

    async def process_message(self, message: Dict[str, Any]):
        """Process a single message from the stream"""
        try:
            # Parse CloudEvent
            payload_str = message.get('payload', '{}')
            cloud_event = json.loads(payload_str)
            data = cloud_event.get('data', {})

            order_id = data.get('order_id')
            tenant = data.get('tenant')
            text = data.get('text')
            correlation_id = data.get('correlation_id')

            if not all([order_id, tenant, text]):
                logger.error(f"Missing required fields in message: {data}")
                return

            logger.info(f"Processing order {order_id} for tenant {tenant}")

            try:
                # Parse the natural language text
                parsed_order = self.parser.parse(text, tenant, order_id)

                # Create success event
                success_event = CloudEvent(
                    source="/sharpi/parser",
                    type="com.sharpi.orders.OrderParsed.v1",
                    subject=f"order:{order_id}",
                    data=parsed_order.dict()
                )

                # Update database and publish event
                async with self.db_pool.acquire() as conn:
                    async with conn.transaction():
                        # Update orders table
                        await conn.execute(
                            """
                            UPDATE orders
                            SET status = 'parsed',
                                payload = $1,
                                updated_at = NOW()
                            WHERE order_id = $2
                            """,
                            json.dumps(parsed_order.dict()),
                            order_id
                        )

                        # Add to outbox for publishing
                        await conn.execute(
                            """
                            INSERT INTO outbox (
                                aggregate_type, aggregate_id, event_type,
                                payload, correlation_id
                            ) VALUES ('order', $1, 'OrderParsed', $2, $3)
                            """,
                            order_id,
                            json.dumps(success_event.dict()),
                            correlation_id
                        )

                logger.info(f"Successfully parsed order {order_id}")

            except Exception as parse_error:
                logger.error(f"Failed to parse order {order_id}: {parse_error}")

                # Create failure event
                failure_event = CloudEvent(
                    source="/sharpi/parser",
                    type="com.sharpi.orders.OrderParseFailed.v1",
                    subject=f"order:{order_id}",
                    data={
                        "tenant": tenant,
                        "order_id": order_id,
                        "reason": str(parse_error),
                        "correlation_id": correlation_id
                    }
                )

                # Update database and publish failure event
                async with self.db_pool.acquire() as conn:
                    async with conn.transaction():
                        await conn.execute(
                            """
                            UPDATE orders
                            SET status = 'failed',
                                error_reason = $1,
                                updated_at = NOW()
                            WHERE order_id = $2
                            """,
                            str(parse_error),
                            order_id
                        )

                        await conn.execute(
                            """
                            INSERT INTO outbox (
                                aggregate_type, aggregate_id, event_type,
                                payload, correlation_id
                            ) VALUES ('order', $1, 'OrderParseFailed', $2, $3)
                            """,
                            order_id,
                            json.dumps(failure_event.dict()),
                            correlation_id
                        )

        except Exception as e:
            logger.error(f"Error processing message: {e}")

    async def run(self):
        """Main loop for consuming messages from Redis stream"""
        consumer_group = "parser-svc"
        consumer_name = f"parser-{uuid.uuid4().hex[:8]}"
        stream_key = "orders.drafted"

        # Create consumer group
        try:
            await self.redis_client.xgroup_create(
                stream_key, consumer_group, id='0', mkstream=True
            )
            logger.info(f"Created consumer group: {consumer_group}")
        except redis.ResponseError as e:
            if "BUSYGROUP" not in str(e):
                raise
            logger.info(f"Consumer group {consumer_group} already exists")

        logger.info(f"Starting parser service as {consumer_name}")

        while True:
            try:
                # Read messages from stream
                messages = await self.redis_client.xreadgroup(
                    consumer_group,
                    consumer_name,
                    {stream_key: '>'},
                    count=10,
                    block=1000
                )

                if messages:
                    for stream_name, stream_messages in messages:
                        for message_id, data in stream_messages:
                            await self.process_message(data)
                            # Acknowledge message
                            await self.redis_client.xack(
                                stream_key, consumer_group, message_id
                            )

            except Exception as e:
                logger.error(f"Error in main loop: {e}")
                await asyncio.sleep(5)

async def main():
    db_url = os.getenv(
        "DATABASE_URL",
        "postgresql://sharpi:sharpi_pass@localhost:5432/sharpi"
    )
    redis_url = os.getenv(
        "REDIS_URL",
        "redis://localhost:6379"
    )

    service = ParserService(db_url, redis_url)

    try:
        await service.connect()
        await service.run()
    finally:
        await service.disconnect()

if __name__ == "__main__":
    asyncio.run(main())