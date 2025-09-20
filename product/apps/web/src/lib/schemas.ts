import { z } from 'zod'

export const OrderDraftRequestSchema = z.object({
  tenant: z.string().min(1),
  text: z.string().min(1),
  idempotency_key: z.string().optional(),
})

export type OrderDraftRequest = z.infer<typeof OrderDraftRequestSchema>

export const OrderParsedPayloadSchema = z.object({
  schema_version: z.literal('1.0'),
  tenant: z.string(),
  order_id: z.string(),
  buyer: z.object({
    buyer_id: z.string(),
    name: z.string(),
  }).optional(),
  lines: z.array(z.object({
    sku: z.string(),
    qty: z.number().min(0),
    unit_price: z.number().min(0).optional(),
    currency: z.string().default('USD'),
  })).min(1),
  notes: z.string().optional(),
})

export type OrderParsedPayload = z.infer<typeof OrderParsedPayloadSchema>

export const CloudEventSchema = z.object({
  specversion: z.literal('1.0'),
  id: z.string(),
  source: z.string(),
  type: z.string(),
  datacontenttype: z.string().default('application/json'),
  subject: z.string().optional(),
  time: z.string().datetime().optional(),
  data: z.any(),
})

export type CloudEvent = z.infer<typeof CloudEventSchema>