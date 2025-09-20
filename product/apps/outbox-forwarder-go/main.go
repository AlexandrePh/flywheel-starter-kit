package main

import (
	"context"
	"database/sql"
	"encoding/json"
	"fmt"
	"log"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/go-redis/redis/v8"
	_ "github.com/lib/pq"
)

type OutboxEvent struct {
	ID            int64           `json:"id"`
	AggregateType string          `json:"aggregate_type"`
	AggregateID   string          `json:"aggregate_id"`
	EventType     string          `json:"event_type"`
	Payload       json.RawMessage `json:"payload"`
	CorrelationID string          `json:"correlation_id"`
}

type Forwarder struct {
	db    *sql.DB
	redis *redis.Client
	ctx   context.Context
}

func NewForwarder(dbURL, redisURL string) (*Forwarder, error) {
	db, err := sql.Open("postgres", dbURL)
	if err != nil {
		return nil, fmt.Errorf("failed to connect to database: %w", err)
	}

	if err := db.Ping(); err != nil {
		return nil, fmt.Errorf("failed to ping database: %w", err)
	}

	opt, err := redis.ParseURL(redisURL)
	if err != nil {
		opt = &redis.Options{
			Addr: redisURL,
		}
	}

	rdb := redis.NewClient(opt)
	ctx := context.Background()

	if err := rdb.Ping(ctx).Err(); err != nil {
		return nil, fmt.Errorf("failed to connect to Redis: %w", err)
	}

	return &Forwarder{
		db:    db,
		redis: rdb,
		ctx:   ctx,
	}, nil
}

func (f *Forwarder) processOutboxEvents() error {
	tx, err := f.db.Begin()
	if err != nil {
		return fmt.Errorf("failed to start transaction: %w", err)
	}
	defer tx.Rollback()

	query := `
		SELECT id, aggregate_type, aggregate_id, event_type, payload, correlation_id
		FROM outbox
		WHERE published_at IS NULL
		ORDER BY id ASC
		LIMIT 10
		FOR UPDATE SKIP LOCKED
	`

	rows, err := tx.Query(query)
	if err != nil {
		return fmt.Errorf("failed to query outbox: %w", err)
	}
	defer rows.Close()

	var events []OutboxEvent
	for rows.Next() {
		var event OutboxEvent
		if err := rows.Scan(&event.ID, &event.AggregateType, &event.AggregateID,
			&event.EventType, &event.Payload, &event.CorrelationID); err != nil {
			return fmt.Errorf("failed to scan row: %w", err)
		}
		events = append(events, event)
	}

	for _, event := range events {
		streamKey := fmt.Sprintf("orders.%s", getStreamName(event.EventType))

		values := map[string]interface{}{
			"payload": string(event.Payload),
		}

		if err := f.redis.XAdd(f.ctx, &redis.XAddArgs{
			Stream: streamKey,
			Values: values,
		}).Err(); err != nil {
			return fmt.Errorf("failed to publish to Redis stream %s: %w", streamKey, err)
		}

		log.Printf("Published event %s to stream %s (ID: %d)", event.EventType, streamKey, event.ID)

		updateQuery := `UPDATE outbox SET published_at = NOW(), publish_attempts = publish_attempts + 1 WHERE id = $1`
		if _, err := tx.Exec(updateQuery, event.ID); err != nil {
			return fmt.Errorf("failed to update outbox record: %w", err)
		}
	}

	if err := tx.Commit(); err != nil {
		return fmt.Errorf("failed to commit transaction: %w", err)
	}

	return nil
}

func getStreamName(eventType string) string {
	switch eventType {
	case "OrderDrafted":
		return "drafted"
	case "OrderParsed":
		return "parsed"
	case "OrderParseFailed":
		return "parse_failed"
	default:
		return "unknown"
	}
}

func (f *Forwarder) Run() {
	ticker := time.NewTicker(100 * time.Millisecond)
	defer ticker.Stop()

	sigChan := make(chan os.Signal, 1)
	signal.Notify(sigChan, syscall.SIGINT, syscall.SIGTERM)

	log.Println("Outbox forwarder started")

	for {
		select {
		case <-ticker.C:
			if err := f.processOutboxEvents(); err != nil {
				log.Printf("Error processing outbox: %v", err)
			}
		case <-sigChan:
			log.Println("Shutting down outbox forwarder")
			return
		}
	}
}

func main() {
	dbURL := os.Getenv("DATABASE_URL")
	if dbURL == "" {
		dbURL = "postgresql://sharpi:sharpi_pass@localhost:5432/sharpi?sslmode=disable"
	}

	redisURL := os.Getenv("REDIS_URL")
	if redisURL == "" {
		redisURL = "localhost:6379"
	}

	forwarder, err := NewForwarder(dbURL, redisURL)
	if err != nil {
		log.Fatalf("Failed to create forwarder: %v", err)
	}

	forwarder.Run()
}