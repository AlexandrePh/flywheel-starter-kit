# Sharpi Orders - Natural Language Order Processing

A cloud-agnostic, event-driven system for processing orders from natural language text. The system accepts natural language order descriptions, acknowledges immediately with 201 Created, and then asynchronously parses them into canonical order structures.

## Architecture Overview

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   Next.js   │────▶│  PostgreSQL │◀────│   Outbox    │
│   Web App   │     │   (Orders)  │     │  Forwarder  │
└─────────────┘     └─────────────┘     └─────────────┘
       │                                        │
       │ SSE                                    │
       ▼                                        ▼
┌─────────────┐                        ┌─────────────┐
│   Browser   │                        │    Redis    │
│             │                        │   Streams   │
└─────────────┘                        └─────────────┘
                                               ▲ │
                                               │ ▼
                                        ┌─────────────┐
                                        │   Parser    │
                                        │  (Python)   │
                                        └─────────────┘
                                               │
                                               ▼
                                        ┌─────────────┐
                                        │  Notifier   │
                                        │    (Go)     │
                                        └─────────────┘
```

## Features

- **Natural Language Processing**: Submit orders in plain text (e.g., "3x SKU123 and 2x SKU456 for buyer 789")
- **Immediate Acknowledgment**: Returns 201 Created immediately with order ID and correlation ID
- **Live Updates**: Server-Sent Events (SSE) stream real-time parsing status to the frontend
- **Transactional Outbox**: Guarantees event publishing even if services crash
- **Contract-First Design**: OpenAPI and AsyncAPI specifications drive development
- **Cloud-Agnostic**: Uses PostgreSQL and Redis, deployable anywhere

## Tech Stack

- **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS, Shadcn UI, Zustand, Tanstack Query
- **Backend Services**:
  - Web API: Next.js API Routes
  - Outbox Forwarder: Go
  - Parser: Python with asyncio
  - Notifier: Go
- **Infrastructure**: PostgreSQL, Redis Streams, Docker Compose
- **LLM Proxies**: LiteLLM (100+ providers), TensorZero (observability & experimentation)
- **Contracts**: OpenAPI 3.0, AsyncAPI 3.0, JSON Schema

## Quick Start

### Prerequisites

- Docker and Docker Compose
- Node.js 20+ and pnpm
- Go 1.21+
- Python 3.11+

### Running Locally

1. **Clone and navigate to the project:**
   ```bash
   cd starter/product
   ```

2. **Set up LLM proxies (optional):**
   ```bash
   # Copy and configure LiteLLM
   cp ../tools/llm-proxies/litellm/.env.example ../tools/llm-proxies/litellm/.env
   # Edit the .env file with your API keys

   # Copy and configure TensorZero
   cp ../tools/llm-proxies/tensorzero/.env.example ../tools/llm-proxies/tensorzero/.env
   # Edit the .env file with your API keys
   ```

3. **Install dependencies for the web app:**
   ```bash
   cd apps/web
   pnpm install
   cd ../..
   ```

4. **Generate go.sum files for Go services:**
   ```bash
   cd apps/outbox-forwarder-go
   go mod tidy
   cd ../notifier-go
   go mod tidy
   cd ../..
   ```

5. **Start all services:**
   ```bash
   docker compose -f infra/docker-compose.yml up --build
   ```

6. **Access the application:**
   - Web UI: http://localhost:3000
   - Create new order: http://localhost:3000/orders/new
   - LiteLLM Proxy: http://localhost:4000
   - TensorZero Gateway: http://localhost:3001
   - ClickHouse Metrics: http://localhost:8123

### Testing the Flow

1. Navigate to http://localhost:3000/orders/new
2. Enter a natural language order, for example:
   - "3x SKU123 and 2x SKU456 for buyer 789"
   - "5 units of SKU-WIDGET-001 for customer John"
3. Click Submit
4. Watch the real-time status updates as your order is:
   - Drafted (immediate)
   - Parsed into structured format (within seconds)
5. View the canonical order structure once parsing completes

## API Endpoints

### POST /api/orders
Create a new order draft from natural language text.

**Request:**
```json
{
  "tenant": "acme",
  "text": "3x SKU123 and 2x SKU456 for buyer 789"
}
```

**Response (201 Created):**
```json
{
  "order_id": "uuid",
  "correlation_id": "uuid",
  "status": "drafted"
}
```

### GET /api/orders/stream?order_id={id}
Server-Sent Events stream for real-time order status updates.

**Events:**
```javascript
data: {"status": "drafted"}
data: {"status": "parsed", "order": {...canonical order...}}
data: {"status": "failed", "reason": "..."}
```

## Project Structure

```
starter/
├── product/
│   ├── contracts/               # API specifications
│   │   ├── openapi.yaml        # REST API spec
│   │   ├── asyncapi.yaml       # Event spec
│   │   └── schemas/            # JSON schemas
│   ├── apps/
│   │   ├── web/                # Next.js frontend + API
│   │   │   └── src/            # Source code (src folder pattern)
│   │   │       ├── app/        # App Router pages & API
│   │   │       ├── components/ # React components
│   │   │       └── lib/        # Utilities & stores
│   │   ├── outbox-forwarder-go/# Publishes outbox events
│   │   ├── parser-py/          # NL parsing service
│   │   └── notifier-go/        # Status notification service
│   ├── infra/
│   │   ├── docker-compose.yml  # Local development
│   │   └── migrate.sql         # Database schema
│   └── .github/workflows/      # CI/CD pipelines
└── tools/
    └── llm-proxies/            # LLM gateway services
        ├── litellm/            # Multi-provider LLM proxy
        └── tensorzero/         # Production LLM gateway
```

**Note:** The web application follows the Next.js src folder pattern for better code organization. See the [Frontend Setup Guide](../docs/FRONTEND_SETUP.md) for details.

## Development

### Running Individual Services

**Web App (development mode):**
```bash
cd apps/web
pnpm dev
```

**Outbox Forwarder:**
```bash
cd apps/outbox-forwarder-go
go run main.go
```

**Parser Service:**
```bash
cd apps/parser-py
python main.py
```

**Notifier Service:**
```bash
cd apps/notifier-go
go run main.go
```

### Database Access

Connect to PostgreSQL:
```bash
docker compose -f infra/docker-compose.yml exec postgres psql -U sharpi -d sharpi
```

Connect to Redis CLI:
```bash
docker compose -f infra/docker-compose.yml exec redis redis-cli
```

### Monitoring Redis Streams

Watch orders.drafted stream:
```bash
docker compose -f infra/docker-compose.yml exec redis redis-cli XREAD BLOCK 0 STREAMS orders.drafted $
```

## CI/CD

The project includes GitHub Actions workflows for:

- **Contract validation**: Lints OpenAPI/AsyncAPI specs, validates schemas
- **Breaking change detection**: Prevents backward-incompatible API changes
- **Client generation**: Auto-generates TypeScript, Go, and Python clients
- **Testing**: Unit tests, type checking, linting for all services
- **Integration testing**: Full E2E test with Docker Compose

## Environment Variables

### Web App
- `DATABASE_URL`: PostgreSQL connection string
- `REDIS_URL`: Redis connection URL

### Go Services
- `DATABASE_URL`: PostgreSQL connection string
- `REDIS_URL`: Redis host:port

### Python Parser
- `DATABASE_URL`: PostgreSQL connection string
- `REDIS_URL`: Redis connection URL

### LLM Proxies
See the `.env.example` files in:
- `../tools/llm-proxies/litellm/.env.example`
- `../tools/llm-proxies/tensorzero/.env.example`

## Troubleshooting

### Services not starting
- Ensure Docker is running
- Check port availability (3000, 5432, 6379)
- Run `docker compose -f infra/docker-compose.yml logs [service-name]`

### Order not parsing
- Check parser logs: `docker compose -f infra/docker-compose.yml logs parser`
- Verify Redis streams are being populated
- Check outbox table for unpublished events

### SSE not working
- Ensure Redis is accessible from the web container
- Check browser console for connection errors
- Verify order_id exists in the database

## License

MIT