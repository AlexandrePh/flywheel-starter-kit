import { NextRequest, NextResponse } from 'next/server'
import { v4 as uuidv4 } from 'uuid'
import { query } from '@/lib/db'
import { OrderDraftRequestSchema, CloudEventSchema } from '@/lib/schemas'
import { z } from 'zod'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validatedData = OrderDraftRequestSchema.parse(body)
    const idempotencyKey = request.headers.get('Idempotency-Key') || validatedData.idempotency_key

    const orderId = uuidv4()
    const correlationId = uuidv4()
    const now = new Date().toISOString()

    if (idempotencyKey) {
      const existing = await query<{ order_id: string; correlation_id: string }>(
        'SELECT order_id, correlation_id FROM orders_draft WHERE tenant = $1 AND idempotency_key = $2',
        [validatedData.tenant, idempotencyKey]
      )

      if (existing.length > 0) {
        return NextResponse.json(
          {
            order_id: existing[0].order_id,
            correlation_id: existing[0].correlation_id,
            status: 'drafted'
          },
          { status: 201 }
        )
      }
    }

    await query('BEGIN')

    try {
      await query(
        `INSERT INTO orders_draft (order_id, tenant, text, correlation_id, idempotency_key, created_at)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [orderId, validatedData.tenant, validatedData.text, correlationId, idempotencyKey, now]
      )

      await query(
        `INSERT INTO orders (order_id, tenant, status, correlation_id, created_at, updated_at)
         VALUES ($1, $2, 'drafted', $3, $4, $4)`,
        [orderId, validatedData.tenant, correlationId, now]
      )

      const cloudEvent = {
        specversion: '1.0',
        id: uuidv4(),
        source: '/sharpi/web/api',
        type: 'com.sharpi.orders.OrderDrafted.v1',
        subject: `order:${orderId}`,
        time: now,
        datacontenttype: 'application/json',
        data: {
          order_id: orderId,
          tenant: validatedData.tenant,
          text: validatedData.text,
          correlation_id: correlationId,
        }
      }

      await query(
        `INSERT INTO outbox (aggregate_type, aggregate_id, event_type, payload, correlation_id, created_at)
         VALUES ('order', $1, 'OrderDrafted', $2, $3, $4)`,
        [orderId, JSON.stringify(cloudEvent), correlationId, now]
      )

      await query('COMMIT')

      return NextResponse.json(
        {
          order_id: orderId,
          correlation_id: correlationId,
          status: 'drafted'
        },
        { status: 201 }
      )
    } catch (error) {
      await query('ROLLBACK')
      throw error
    }
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid request data', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Error creating order:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}