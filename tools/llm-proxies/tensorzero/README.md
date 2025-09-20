# TensorZero Gateway

TensorZero is an open-source LLM gateway that provides observability, optimization, and experimentation for production LLM applications.

## Quick Start

1. **Copy the environment file:**
   ```bash
   cp .env.example .env
   ```

2. **Add your API keys to `.env`:**
   - Set your OpenAI, Anthropic, or other provider API keys

3. **Start the services:**
   ```bash
   cd starter/product/infra
   docker-compose up tensorzero clickhouse
   ```

4. **Test the connection:**
   ```bash
   curl http://localhost:3001/health
   ```

## Usage

### Python Client

```python
from tensorzero import TensorZeroGateway

# Connect to the gateway
client = TensorZeroGateway(
    base_url="http://localhost:3001"
)

# Make an inference call
response = client.inference(
    function="chat",
    variant="smart",  # Uses GPT-4o as configured
    input={
        "messages": [
            {"role": "user", "content": "Hello, how are you?"}
        ]
    }
)

print(response.output)

# Log feedback for the inference
client.feedback(
    inference_id=response.inference_id,
    metric="helpfulness",
    value=0.9
)
```

### Direct API Call

```bash
curl -X POST http://localhost:3001/inference \
  -H "Content-Type: application/json" \
  -d '{
    "function": "chat",
    "variant": "fast",
    "input": {
      "messages": [
        {"role": "user", "content": "Hello!"}
      ]
    }
  }'
```

### OpenAI-Compatible Mode

```python
from openai import OpenAI

# TensorZero can act as an OpenAI-compatible endpoint
client = OpenAI(
    api_key="not-needed",  # TensorZero handles auth via env vars
    base_url="http://localhost:3001/openai/v1"
)

response = client.chat.completions.create(
    model="functions.chat.variants.smart",  # Reference TensorZero functions
    messages=[
        {"role": "user", "content": "Hello!"}
    ]
)
```

### Using from Other Services

From within the Docker network, use `http://tensorzero:3000` as the base URL (note: internal port is 3000).

## Configuration

### Adding New Models

Edit `config/tensorzero.toml`:

```toml
[models.your-model]
routing = ["your-provider"]

[providers.your-provider]
type = "openai-compatible"
api_key_env = "YOUR_API_KEY"
base_url = "https://api.your-provider.com/v1"
```

### Function Variants

Create different variants for A/B testing:

```toml
[functions.chat.variants.experimental]
type = "chat_completion"
model = "gpt-4o"
temperature = 0.9
system_template = "You are a creative assistant."
```

### Structured Output (JSON Mode)

Define functions that return structured data:

```toml
[functions.extract_data]
type = "json"
schema = '''
{
  "type": "object",
  "properties": {
    "entities": {"type": "array", "items": {"type": "string"}},
    "sentiment": {"type": "string", "enum": ["positive", "neutral", "negative"]}
  }
}
'''

[functions.extract_data.variants.default]
type = "chat_completion"
model = "gpt-4o-mini"
temperature = 0
```

## Features

### Observability

TensorZero stores all inferences and metrics in ClickHouse:

```python
# Log custom metrics
client.feedback(
    inference_id=inference_id,
    metric="accuracy",
    value=True
)

# Query metrics (via ClickHouse)
# Access ClickHouse UI at http://localhost:8123
```

### Experimentation

Run A/B tests between different models or prompts:

```toml
[experiments.model_test]
hypothesis = "GPT-4o performs better than GPT-3.5 for our use case"
variants = ["functions.chat.variants.fast", "functions.chat.variants.smart"]
traffic_split = [0.5, 0.5]
metrics = ["accuracy", "latency"]
```

### Routing & Fallbacks

Configure automatic fallbacks:

```toml
[models.primary]
routing = ["openai", "anthropic"]  # Falls back to Anthropic if OpenAI fails
```

### Templates

Use templates for consistent prompting:

```toml
[templates.code_review]
content = """
Review this code for:
1. Bugs
2. Performance issues
3. Best practices

Code:
{code}
"""
```

## Monitoring

### Health Check
```bash
curl http://localhost:3001/health
```

### Metrics Dashboard

Access ClickHouse for metrics:
- URL: http://localhost:8123
- Database: `tensorzero`
- Username: `default` (no password)

Example queries:
```sql
-- View recent inferences
SELECT * FROM tensorzero.inferences
ORDER BY timestamp DESC
LIMIT 10;

-- Get average latency by model
SELECT
    model,
    avg(latency_ms) as avg_latency,
    count(*) as request_count
FROM tensorzero.inferences
GROUP BY model;

-- View feedback metrics
SELECT * FROM tensorzero.feedback
WHERE metric_name = 'helpfulness'
ORDER BY timestamp DESC;
```

### Logs
```bash
docker logs sharpi-tensorzero
docker logs sharpi-clickhouse
```

## Advanced Features

### Custom Tools

Define tools that models can use:

```toml
[tools.search]
description = "Search for information"
parameters = '''
{
  "type": "object",
  "properties": {
    "query": {"type": "string"}
  }
}
'''
```

### Multi-Turn Conversations

TensorZero maintains conversation context:

```python
# First message
response1 = client.inference(
    function="chat",
    input={"messages": [{"role": "user", "content": "My name is Alex"}]}
)

# Follow-up with context
response2 = client.inference(
    function="chat",
    input={
        "messages": [
            {"role": "user", "content": "My name is Alex"},
            {"role": "assistant", "content": response1.output},
            {"role": "user", "content": "What's my name?"}
        ]
    }
)
```

### Batch Processing

Process multiple requests efficiently:

```python
import asyncio
from tensorzero import AsyncTensorZeroGateway

async def batch_process(items):
    client = AsyncTensorZeroGateway(base_url="http://localhost:3001")

    tasks = [
        client.inference(
            function="extract_json",
            input={"text": item}
        )
        for item in items
    ]

    return await asyncio.gather(*tasks)
```

## Troubleshooting

### Connection Refused
- Ensure services are running: `docker ps | grep tensorzero`
- Check that ClickHouse is healthy: `docker ps | grep clickhouse`
- Verify port 3001 is available

### Model Not Found
- Check model is defined in `tensorzero.toml`
- Ensure provider is configured correctly
- Restart service after config changes

### ClickHouse Connection Issues
- ClickHouse may take 10-15 seconds to initialize
- Check logs: `docker logs sharpi-clickhouse`
- Ensure sufficient disk space for data storage

### Missing API Keys
- Verify all required API keys are in `.env`
- Check that env file is being loaded: `docker-compose config`

## Performance Optimization

### Caching
TensorZero automatically caches inference results in ClickHouse.

### Connection Pooling
Configure in `.env`:
```bash
TENSORZERO_MAX_CONNECTIONS=100
TENSORZERO_CONNECTION_TIMEOUT=30
```

### Batch Size
For high throughput, use batch inference:
```toml
[gateway]
max_batch_size = 10
batch_timeout_ms = 100
```

## Security Notes

- Use HTTPS in production
- Secure ClickHouse with authentication in production
- Rotate API keys regularly
- Monitor usage to detect anomalies
- Configure rate limiting if exposed publicly

## Resources

- [TensorZero Documentation](https://www.tensorzero.com/docs)
- [GitHub Repository](https://github.com/tensorzero/tensorzero)
- [API Reference](https://www.tensorzero.com/docs/gateway/api)