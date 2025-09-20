# LiteLLM Proxy

LiteLLM provides a unified interface to call 100+ LLM providers using the OpenAI format.

## Quick Start

1. **Copy the environment file:**
   ```bash
   cp .env.example .env
   ```

2. **Add your API keys to `.env`:**
   - Set `LITELLM_MASTER_KEY` (generate with `openssl rand -hex 32`)
   - Add your provider API keys (OpenAI, Anthropic, etc.)

3. **Start the service:**
   ```bash
   cd starter/product/infra
   docker-compose up litellm
   ```

4. **Test the connection:**
   ```bash
   curl http://localhost:4000/health
   ```

## Usage

### Using the OpenAI SDK

```python
from openai import OpenAI

client = OpenAI(
    api_key="your-litellm-master-key",  # Use the LITELLM_MASTER_KEY
    base_url="http://localhost:4000"
)

# Call any configured model
response = client.chat.completions.create(
    model="gpt-4",  # or "claude-3-opus", "gpt-3.5-turbo", etc.
    messages=[
        {"role": "user", "content": "Hello, how are you?"}
    ]
)
```

### Direct API Call

```bash
curl -X POST http://localhost:4000/chat/completions \
  -H "Authorization: Bearer your-litellm-master-key" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "gpt-3.5-turbo",
    "messages": [{"role": "user", "content": "Hello!"}]
  }'
```

### Using from Other Services

From within the Docker network, use `http://litellm:4000` as the base URL.

## Configuration

### Adding New Models

Edit `config/litellm_config.yaml`:

```yaml
model_list:
  - model_name: "your-custom-model"
    litellm_params:
      model: "provider/model-name"
      api_key: "os.environ/YOUR_API_KEY"
      # Add any custom parameters
      temperature: 0.7
      max_tokens: 2000
```

### Supported Providers

- OpenAI
- Anthropic (Claude)
- Azure OpenAI
- Google Vertex AI (Gemini)
- AWS Bedrock
- Cohere
- Hugging Face
- Replicate
- Together AI
- Ollama (local models)
- Any OpenAI-compatible API

### Load Balancing

Configure multiple deployments of the same model:

```yaml
model_list:
  - model_name: "gpt-4"
    litellm_params:
      model: "openai/gpt-4"
      api_key: "os.environ/OPENAI_API_KEY_1"

  - model_name: "gpt-4"
    litellm_params:
      model: "openai/gpt-4"
      api_key: "os.environ/OPENAI_API_KEY_2"
```

## Features

### Cost Tracking

View usage and costs:
```bash
curl http://localhost:4000/spend/report \
  -H "Authorization: Bearer your-master-key"
```

### Rate Limiting

Configure per-model or per-user limits in `litellm_config.yaml`:

```yaml
general_settings:
  max_requests_per_minute: 1000
  max_tokens_per_minute: 100000
```

### Caching

Responses are automatically cached in Redis. Duplicate requests return cached results.

### Fallbacks

If a model fails, LiteLLM automatically tries the next available model:

```yaml
router_settings:
  enable_fallbacks: true
  fallback_models:
    gpt-4: ["gpt-3.5-turbo", "claude-3-sonnet"]
```

## Admin UI

Access the admin interface at http://localhost:4000/ui (requires master key).

## Monitoring

### Health Check
```bash
curl http://localhost:4000/health
```

### Metrics
```bash
curl http://localhost:4000/metrics
```

### Logs
```bash
docker logs sharpi-litellm
```

## Troubleshooting

### Connection Refused
- Ensure the service is running: `docker ps | grep litellm`
- Check logs: `docker logs sharpi-litellm`
- Verify port 4000 is not already in use

### Invalid API Key
- Check that your API keys are correctly set in `.env`
- Ensure you're using the master key for requests
- Verify provider API keys are valid

### Model Not Found
- Check that the model is configured in `litellm_config.yaml`
- Ensure the model name matches exactly
- Restart the service after configuration changes

## Advanced Configuration

### Database Usage Tracking

LiteLLM automatically creates tables in the shared PostgreSQL database to track:
- Request logs
- User usage
- Model costs
- Team budgets

### Custom Authentication

Implement custom auth by adding to `litellm_config.yaml`:

```yaml
general_settings:
  custom_auth: "your_module.auth_function"
```

### Webhook Notifications

Set up alerts for failures or budget limits:

```yaml
litellm_settings:
  alert_to_webhook_url: "os.environ/SLACK_WEBHOOK_URL"
  alert_types: ["budget_alerts", "model_outage_alerts"]
```

## Security Notes

- Always use HTTPS in production
- Rotate the master key regularly
- Use environment variables for sensitive data
- Configure rate limiting to prevent abuse
- Monitor usage and set budget alerts

## Resources

- [LiteLLM Documentation](https://docs.litellm.ai/docs/)
- [Supported Models](https://docs.litellm.ai/docs/providers)
- [Configuration Reference](https://docs.litellm.ai/docs/proxy/configs)