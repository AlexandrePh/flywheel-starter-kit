-- Sharpi Orders Database Schema
-- PostgreSQL migration script

-- Orders draft table for initial NL text storage
CREATE TABLE IF NOT EXISTS orders_draft (
  order_id TEXT PRIMARY KEY,
  tenant TEXT NOT NULL,
  text TEXT NOT NULL,
  correlation_id TEXT NOT NULL,
  idempotency_key TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(tenant, idempotency_key)
);

CREATE INDEX idx_orders_draft_tenant ON orders_draft(tenant);
CREATE INDEX idx_orders_draft_created_at ON orders_draft(created_at);

-- Main orders table with status and parsed payload
CREATE TABLE IF NOT EXISTS orders (
  order_id TEXT PRIMARY KEY,
  tenant TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('drafted', 'parsed', 'failed')),
  payload JSONB,
  error_reason TEXT,
  correlation_id TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_orders_tenant ON orders(tenant);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_updated_at ON orders(updated_at);

-- Outbox table for transactional event publishing
CREATE TABLE IF NOT EXISTS outbox (
  id BIGSERIAL PRIMARY KEY,
  aggregate_type TEXT NOT NULL,
  aggregate_id TEXT NOT NULL,
  event_type TEXT NOT NULL,
  payload JSONB NOT NULL,
  correlation_id TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  published_at TIMESTAMPTZ,
  publish_attempts INT DEFAULT 0
);

CREATE INDEX idx_outbox_unpublished ON outbox(published_at) WHERE published_at IS NULL;
CREATE INDEX idx_outbox_aggregate ON outbox(aggregate_type, aggregate_id);
CREATE INDEX idx_outbox_created_at ON outbox(created_at);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger for orders table
CREATE TRIGGER orders_updated_at_trigger
  BEFORE UPDATE ON orders
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();