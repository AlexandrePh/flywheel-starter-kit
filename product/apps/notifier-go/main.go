package main

import (
	"context"
	"encoding/json"
	"fmt"
	"log"
	"os"
	"os/signal"
	"strings"
	"syscall"
	"time"

	"github.com/go-redis/redis/v8"
)

type CloudEvent struct {
	SpecVersion     string          `json:"specversion"`
	ID              string          `json:"id"`
	Source          string          `json:"source"`
	Type            string          `json:"type"`
	DataContentType string          `json:"datacontenttype"`
	Subject         string          `json:"subject"`
	Time            string          `json:"time"`
	Data            json.RawMessage `json:"data"`
}

type OrderStatusUpdate struct {
	Status string          `json:"status"`
	Order  json.RawMessage `json:"order,omitempty"`
	Reason string          `json:"reason,omitempty"`
}

type Notifier struct {
	redis *redis.Client
	ctx   context.Context
}

func NewNotifier(redisURL string) (*Notifier, error) {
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

	return &Notifier{
		redis: rdb,
		ctx:   ctx,
	}, nil
}

func (n *Notifier) createConsumerGroup(stream, group string) error {
	err := n.redis.XGroupCreateMkStream(n.ctx, stream, group, "0").Err()
	if err != nil && !strings.Contains(err.Error(), "BUSYGROUP") {
		return fmt.Errorf("failed to create consumer group: %w", err)
	}
	return nil
}

func (n *Notifier) processMessage(stream string, message redis.XMessage) error {
	payloadStr, ok := message.Values["payload"].(string)
	if !ok {
		return fmt.Errorf("payload not found in message")
	}

	var cloudEvent CloudEvent
	if err := json.Unmarshal([]byte(payloadStr), &cloudEvent); err != nil {
		return fmt.Errorf("failed to parse CloudEvent: %w", err)
	}

	// Extract order ID from subject (format: "order:{order_id}")
	orderID := ""
	if strings.HasPrefix(cloudEvent.Subject, "order:") {
		orderID = strings.TrimPrefix(cloudEvent.Subject, "order:")
	} else {
		// Try to extract from data
		var data map[string]interface{}
		if err := json.Unmarshal(cloudEvent.Data, &data); err == nil {
			if id, ok := data["order_id"].(string); ok {
				orderID = id
			}
		}
	}

	if orderID == "" {
		return fmt.Errorf("order ID not found in event")
	}

	// Create status update based on event type
	var statusUpdate OrderStatusUpdate

	switch cloudEvent.Type {
	case "com.sharpi.orders.OrderParsed.v1":
		statusUpdate = OrderStatusUpdate{
			Status: "parsed",
			Order:  cloudEvent.Data,
		}
		log.Printf("Order %s parsed successfully", orderID)

	case "com.sharpi.orders.OrderParseFailed.v1":
		var failureData map[string]interface{}
		if err := json.Unmarshal(cloudEvent.Data, &failureData); err == nil {
			reason, _ := failureData["reason"].(string)
			statusUpdate = OrderStatusUpdate{
				Status: "failed",
				Reason: reason,
			}
		}
		log.Printf("Order %s parsing failed", orderID)

	default:
		log.Printf("Ignoring event type: %s", cloudEvent.Type)
		return nil
	}

	// Publish to per-order status stream
	statusStreamKey := fmt.Sprintf("orders.status:%s", orderID)

	statusJSON, err := json.Marshal(statusUpdate)
	if err != nil {
		return fmt.Errorf("failed to marshal status update: %w", err)
	}

	values := map[string]interface{}{
		"status": statusUpdate.Status,
	}
	if statusUpdate.Status == "parsed" && statusUpdate.Order != nil {
		values["order"] = string(statusUpdate.Order)
	} else if statusUpdate.Status == "failed" && statusUpdate.Reason != "" {
		values["reason"] = statusUpdate.Reason
	}

	if err := n.redis.XAdd(n.ctx, &redis.XAddArgs{
		Stream: statusStreamKey,
		Values: values,
		MaxLen: 100,
		Approx: true,
	}).Err(); err != nil {
		return fmt.Errorf("failed to publish to status stream: %w", err)
	}

	log.Printf("Published status update to %s: %s", statusStreamKey, string(statusJSON))
	return nil
}

func (n *Notifier) Run() error {
	consumerGroup := "notifier-svc"
	consumerName := "notifier-1"
	streams := []string{"orders.parsed", "orders.parse_failed"}

	// Create consumer groups
	for _, stream := range streams {
		if err := n.createConsumerGroup(stream, consumerGroup); err != nil {
			return err
		}
	}

	log.Println("Notifier service started")

	// Create stream args for multiple streams
	streamArgs := make([]string, 0, len(streams)*2)
	for _, stream := range streams {
		streamArgs = append(streamArgs, stream, ">")
	}

	for {
		// Read from multiple streams
		result, err := n.redis.XReadGroup(n.ctx, &redis.XReadGroupArgs{
			Group:    consumerGroup,
			Consumer: consumerName,
			Streams:  streamArgs,
			Count:    10,
			Block:    time.Second,
		}).Result()

		if err != nil {
			if err == redis.Nil {
				continue
			}
			log.Printf("Error reading from streams: %v", err)
			time.Sleep(time.Second)
			continue
		}

		for _, stream := range result {
			for _, message := range stream.Messages {
				if err := n.processMessage(stream.Stream, message); err != nil {
					log.Printf("Error processing message %s: %v", message.ID, err)
				} else {
					// Acknowledge message
					if err := n.redis.XAck(n.ctx, stream.Stream, consumerGroup, message.ID).Err(); err != nil {
						log.Printf("Error acknowledging message %s: %v", message.ID, err)
					}
				}
			}
		}
	}
}

func main() {
	redisURL := os.Getenv("REDIS_URL")
	if redisURL == "" {
		redisURL = "localhost:6379"
	}

	notifier, err := NewNotifier(redisURL)
	if err != nil {
		log.Fatalf("Failed to create notifier: %v", err)
	}

	// Handle graceful shutdown
	go func() {
		sigChan := make(chan os.Signal, 1)
		signal.Notify(sigChan, syscall.SIGINT, syscall.SIGTERM)
		<-sigChan
		log.Println("Shutting down notifier")
		os.Exit(0)
	}()

	if err := notifier.Run(); err != nil {
		log.Fatalf("Notifier failed: %v", err)
	}
}