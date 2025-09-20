# LLM Proxies for Starter Tools

This directory contains two production-ready LLM proxy services that provide unified interfaces to multiple AI model providers.

## Available Proxies

### 1. LiteLLM
- **Purpose**: Call 100+ LLMs using the OpenAI format
- **Port**: 4000
- **Best for**: Simple integration, cost tracking, load balancing
- **[Documentation](./litellm/README.md)**

### 2. TensorZero
- **Purpose**: Enterprise-grade LLM gateway with observability and experimentation
- **Port**: 3001 (Gateway), 8123 (ClickHouse metrics)
- **Best for**: A/B testing, metrics collection, production optimization
- **[Documentation](./tensorzero/README.md)**

## Quick Start

### Step 1: Set Up Environment Variables

For both proxies:
```bash
cd starter/tools/llm-proxies/litellm
cp .env.example .env
# Edit .env with your API keys

cd ../tensorzero
cp .env.example .env
# Edit .env with your API keys
```

### Step 2: Start the Services

```bash
cd starter/product/infra

# Start both proxies
docker-compose up litellm tensorzero clickhouse

# Or start individually
docker-compose up litellm
docker-compose up tensorzero clickhouse
```

### Step 3: Test the Services

```bash
# Test LiteLLM
curl http://localhost:4000/health

# Test TensorZero
curl http://localhost:3001/health
```

## Choosing Between Proxies

| Feature | LiteLLM | TensorZero |
|---------|---------|------------|
| **Setup Complexity** | Simple | Moderate (requires ClickHouse) |
| **OpenAI Compatibility** | ✅ Native | ✅ Compatible mode |
| **Supported Providers** | 100+ | Major providers |
| **Cost Tracking** | ✅ Built-in | Via metrics |
| **A/B Testing** | Basic routing | ✅ Advanced |
| **Observability** | Basic logs | ✅ Full metrics in ClickHouse |
| **Caching** | ✅ Redis | ✅ ClickHouse |
| **Load Balancing** | ✅ | ✅ |
| **Fallbacks** | ✅ | ✅ |
| **Custom Functions** | ❌ | ✅ Function variants |
| **Structured Output** | Via provider | ✅ JSON mode |
| **Experimentation** | ❌ | ✅ Built-in |

## Common Use Cases

### Use LiteLLM when:
- You need a drop-in OpenAI replacement
- You want to manage costs across multiple providers
- You need simple load balancing and fallbacks
- You're prototyping with many different models

### Use TensorZero when:
- You need detailed observability and metrics
- You want to run A/B tests between models/prompts
- You need structured output with JSON schemas
- You're optimizing production LLM applications

## Integration Examples

### From Your Application Code

#### Using LiteLLM
```python
from openai import OpenAI

client = OpenAI(
    api_key="your-litellm-master-key",
    base_url="http://localhost:4000"  # or http://litellm:4000 from Docker
)

response = client.chat.completions.create(
    model="gpt-4",
    messages=[{"role": "user", "content": "Hello!"}]
)
```

#### Using TensorZero
```python
from tensorzero import TensorZeroGateway

client = TensorZeroGateway(
    base_url="http://localhost:3001"  # or http://tensorzero:3000 from Docker
)

response = client.inference(
    function="chat",
    variant="smart",
    input={"messages": [{"role": "user", "content": "Hello!"}]}
)
```

### From Docker Services

In your `docker-compose.yml`, services can access:
- LiteLLM at `http://litellm:4000`
- TensorZero at `http://tensorzero:3000` (internal port)

## Adding Models

### For LiteLLM
Edit `litellm/config/litellm_config.yaml`:
```yaml
model_list:
  - model_name: "new-model"
    litellm_params:
      model: "provider/model-id"
      api_key: "os.environ/PROVIDER_API_KEY"
```

### For TensorZero
Edit `tensorzero/config/tensorzero.toml`:
```toml
[models.new-model]
routing = ["provider"]

[providers.provider]
type = "openai-compatible"
api_key_env = "PROVIDER_API_KEY"
```

## Architecture

```
┌─────────────────────────────────────────────────┐
│                  Your Application                │
└────────────┬───────────────────┬─────────────────┘
             │                   │
             ▼                   ▼
    ┌────────────────┐   ┌────────────────┐
    │    LiteLLM     │   │   TensorZero   │
    │   Port: 4000   │   │   Port: 3001   │
    └────────┬────────┘   └────────┬────────┘
             │                     │
             │                     ├──► ClickHouse (Metrics)
             │                     │    Port: 8123
             ▼                     ▼
    ┌────────────────────────────────────────┐
    │          AI Model Providers            │
    │  (OpenAI, Anthropic, Azure, etc.)      │
    └────────────────────────────────────────┘
```

## Monitoring

### LiteLLM Dashboard
- Admin UI: http://localhost:4000/ui
- Metrics: http://localhost:4000/metrics
- Spend Report: http://localhost:4000/spend/report

### TensorZero Metrics
- ClickHouse UI: http://localhost:8123
- Query metrics directly in ClickHouse
- View inferences, feedback, and experiments

## Security Considerations

1. **API Keys**: Never commit `.env` files with real API keys
2. **Master Keys**: Generate secure master keys for LiteLLM
3. **Network**: In production, use HTTPS and proper authentication
4. **Rate Limiting**: Configure limits to prevent abuse
5. **Monitoring**: Set up alerts for unusual usage patterns

## Troubleshooting

### Port Conflicts
If ports are already in use:
- LiteLLM: Change port in docker-compose.yml and config
- TensorZero: Change port mapping in docker-compose.yml

### Service Won't Start
```bash
# Check logs
docker logs sharpi-litellm
docker logs sharpi-tensorzero
docker logs sharpi-clickhouse

# Verify config files
docker-compose config

# Check if services are running
docker ps | grep -E "litellm|tensorzero|clickhouse"
```

### API Key Issues
- Ensure `.env` files exist (not just `.env.example`)
- Verify API keys are valid
- Check environment variables are loaded: `docker-compose config`

## Resources

- [LiteLLM Documentation](https://docs.litellm.ai/docs/)
- [TensorZero Documentation](https://www.tensorzero.com/docs)
- [OpenAI API Reference](https://platform.openai.com/docs/api-reference)
- [Anthropic API Reference](https://docs.anthropic.com/claude/reference)