# Ollama Setup Guide for LLM Proxies

This guide helps you use LiteLLM and TensorZero with your local Ollama models - **no internet required!**

## Prerequisites

1. **Ollama installed and running** on your host machine
   - Check with: `ollama list`
   - Start Ollama if needed: `ollama serve`

2. **Models already downloaded**
   - Your available models:
     - `gemma3:27b` (17 GB) - Best quality, slower
     - `qwen3-coder:latest` (18 GB) - Optimized for coding
     - `gemma3:12b` (8.1 GB) - Good balance of speed and quality

## Quick Start

### Option 1: Use the Ollama-specific Docker Compose (Recommended)

```bash
cd starter/product/infra

# Start services with Ollama configuration
docker-compose -f docker-compose.yml -f docker-compose-ollama.yml up litellm tensorzero clickhouse

# Or start just one proxy
docker-compose -f docker-compose.yml -f docker-compose-ollama.yml up litellm
```

### Option 2: Manual Configuration

1. **For LiteLLM:**
   ```bash
   # Use the Ollama config file
   docker run \
     -v "$(pwd)/../../tools/llm-proxies/litellm/config/litellm_config_ollama.yaml:/app/config.yaml" \
     -p 4000:4000 \
     --add-host=host.docker.internal:host-gateway \
     ghcr.io/berriai/litellm:main-latest \
     --config /app/config.yaml --port 4000
   ```

2. **For TensorZero:**
   ```bash
   # Start ClickHouse first
   docker run -d \
     --name clickhouse \
     -p 8123:8123 -p 9000:9000 \
     clickhouse/clickhouse-server:24.3

   # Then start TensorZero
   docker run \
     -v "$(pwd)/../../tools/llm-proxies/tensorzero/config/tensorzero_ollama.toml:/app/config.toml" \
     -p 3001:3000 \
     --add-host=host.docker.internal:host-gateway \
     tensorzero/gateway:latest \
     --config-path /app/config.toml
   ```

## Testing Your Setup

### Test LiteLLM with Ollama

```python
from openai import OpenAI

client = OpenAI(
    api_key="ollama-local-key",  # Any string works for local
    base_url="http://localhost:4000"
)

# Test with your fastest model
response = client.chat.completions.create(
    model="gemma3-12b",  # or "fast" alias
    messages=[
        {"role": "user", "content": "Hello! Tell me a joke."}
    ],
    stream=True  # Streaming is supported!
)

for chunk in response:
    print(chunk.choices[0].delta.content or "", end="")
```

### Test TensorZero with Ollama

```python
import requests

# Simple inference call
response = requests.post(
    "http://localhost:3001/inference",
    json={
        "function": "chat",
        "variant": "fast",  # Uses gemma3-12b
        "input": {
            "messages": [
                {"role": "user", "content": "Hello! Tell me a joke."}
            ]
        }
    }
)

print(response.json())
```

### Test Code Generation

```python
# Using LiteLLM
response = client.chat.completions.create(
    model="qwen3-coder",  # or "coder" alias
    messages=[
        {"role": "user", "content": "Write a Python function to calculate fibonacci numbers"}
    ],
    temperature=0.2  # Lower for more precise code
)

# Using TensorZero
response = requests.post(
    "http://localhost:3001/inference",
    json={
        "function": "code_gen",
        "variant": "default",
        "input": {
            "messages": [
                {"role": "user", "content": "Write a Python function to calculate fibonacci numbers"}
            ]
        }
    }
)
```

## Available Models and Aliases

### LiteLLM Model Names:
- `gemma3-27b` - Full 27B Gemma model
- `gemma3-12b` - Faster 12B Gemma model
- `qwen3-coder` - Qwen Coder model
- `smart` - Alias for gemma3-27b
- `fast` - Alias for gemma3-12b
- `coder` - Alias for qwen3-coder

### TensorZero Functions:
- `chat` - General conversation
  - Variants: `smart` (27B), `fast` (12B), `balanced` (12B with medium settings)
- `code_gen` - Code generation
  - Variants: `default` (low temp), `creative` (higher temp)
- `analyze` - Analysis tasks
  - Variants: `thorough` (27B), `quick` (12B)
- `summarize` - Summarization
  - Variants: `brief`, `detailed`
- `extract_json` - Structured data extraction

## Performance Tips

### 1. Model Selection
- **Use `gemma3-12b`** for most tasks - good balance
- **Use `gemma3-27b`** only when quality is critical
- **Use `qwen3-coder`** specifically for code tasks

### 2. Optimize for Speed
```python
# Shorter max tokens for faster responses
response = client.chat.completions.create(
    model="fast",
    messages=[{"role": "user", "content": "Explain quantum computing"}],
    max_tokens=500  # Limit response length
)
```

### 3. Use Caching
Both proxies cache responses in Redis. Repeated queries will be instant!

### 4. Hardware Considerations
- **RAM**: Ollama needs ~2x model size in RAM
- **GPU**: Models will use GPU if available (much faster)
- **CPU**: Works but slower, especially for 27B model

## Monitoring Performance

### Check Ollama Resource Usage
```bash
# See which models are loaded
curl http://localhost:11434/api/ps

# Check system resources
docker stats
```

### View TensorZero Metrics
```sql
-- Connect to ClickHouse at http://localhost:8123
-- Database: tensorzero

-- Average response time by model
SELECT
    model,
    avg(latency_ms) as avg_latency,
    count(*) as requests
FROM tensorzero.inferences
GROUP BY model
ORDER BY avg_latency;
```

## Troubleshooting

### "Connection refused" to Ollama
1. Ensure Ollama is running: `ollama serve`
2. Check it's accessible: `curl http://localhost:11434/api/tags`
3. Verify Docker can reach host: The compose files include `host.docker.internal:host-gateway`

### Slow responses
1. Check if models are loaded in memory: `curl http://localhost:11434/api/ps`
2. First request loads the model (slow), subsequent requests are faster
3. Consider using smaller models (`gemma3-12b` instead of `gemma3-27b`)

### Out of memory
1. Stop unused models: `curl -X DELETE http://localhost:11434/api/ps/MODEL_NAME`
2. Use only one model at a time
3. Consider `low_vram: true` option in configs

### Models not found
1. Ensure models are downloaded: `ollama list`
2. Check exact model names match in configs
3. Pull missing models: `ollama pull MODEL_NAME`

## Advanced Configuration

### Adjust Context Window
Edit the Ollama config files to change context size:
```toml
# In tensorzero_ollama.toml
num_ctx = 8192  # Increase for longer conversations (uses more RAM)
```

### Fine-tune Performance
```yaml
# In litellm_config_ollama.yaml
ollama_settings:
  num_gpu: 1      # Number of GPUs
  num_thread: 8   # CPU threads
  num_batch: 512  # Batch size
  f16_kv: true    # Use 16-bit for memory efficiency
```

### Add New Ollama Models
1. Pull the model: `ollama pull new-model`
2. Add to configs:
   ```yaml
   # LiteLLM
   - model_name: "new-model"
     litellm_params:
       model: "ollama/new-model"
       api_base: "http://host.docker.internal:11434"
   ```
   ```toml
   # TensorZero
   [models.new-model]
   routing = ["ollama"]
   ```

## Benefits of Local Models

✅ **No API costs** - Run unlimited requests
✅ **Complete privacy** - Data never leaves your machine
✅ **No rate limits** - Only limited by your hardware
✅ **Offline capable** - Works without internet
✅ **Customizable** - Fine-tune models for your needs
✅ **Low latency** - No network round trips

## Next Steps

1. **Experiment with different models** for your use case
2. **Monitor performance** using ClickHouse metrics
3. **Optimize prompts** for your specific models
4. **Set up A/B tests** in TensorZero to compare variants
5. **Consider fine-tuning** models with Ollama for specific tasks

Enjoy your fully local, private LLM setup! 🚀