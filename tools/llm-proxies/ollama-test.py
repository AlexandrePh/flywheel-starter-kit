#!/usr/bin/env python3
"""
Quick test script for Ollama integration with LiteLLM and TensorZero.
Requires: pip install openai requests
"""

import sys
import time
import requests
from openai import OpenAI

def test_ollama_direct():
    """Test direct connection to Ollama"""
    print("Testing direct Ollama connection...")
    try:
        response = requests.get("http://localhost:11434/api/tags")
        models = response.json()["models"]
        print(f"✅ Ollama is running with {len(models)} models:")
        for model in models:
            print(f"   - {model['name']} ({model['size'] / 1e9:.1f} GB)")
        return True
    except Exception as e:
        print(f"❌ Ollama not accessible: {e}")
        print("   Make sure Ollama is running: ollama serve")
        return False

def test_litellm():
    """Test LiteLLM with Ollama models"""
    print("\nTesting LiteLLM proxy...")
    try:
        client = OpenAI(
            api_key="ollama-local-key",
            base_url="http://localhost:4000"
        )

        # Test with fast model
        print("  Testing gemma3-12b (fast)...")
        start = time.time()
        response = client.chat.completions.create(
            model="fast",  # Uses gemma3-12b
            messages=[
                {"role": "user", "content": "Say 'Hello from LiteLLM!' in 5 words or less."}
            ],
            max_tokens=50
        )
        elapsed = time.time() - start
        print(f"  ✅ Response ({elapsed:.1f}s): {response.choices[0].message.content}")

        # Test code generation
        print("  Testing qwen3-coder...")
        start = time.time()
        response = client.chat.completions.create(
            model="coder",
            messages=[
                {"role": "user", "content": "Write a one-line Python function to add two numbers."}
            ],
            max_tokens=100,
            temperature=0.2
        )
        elapsed = time.time() - start
        print(f"  ✅ Code ({elapsed:.1f}s): {response.choices[0].message.content}")

        return True
    except Exception as e:
        print(f"  ❌ LiteLLM error: {e}")
        print("     Start with: docker-compose -f docker-compose.yml -f docker-compose-ollama.yml up litellm")
        return False

def test_tensorzero():
    """Test TensorZero with Ollama models"""
    print("\nTesting TensorZero gateway...")
    try:
        # Test health
        response = requests.get("http://localhost:3001/health")
        if response.status_code != 200:
            raise Exception(f"Health check failed: {response.status_code}")
        print("  ✅ TensorZero is healthy")

        # Test chat function
        print("  Testing chat function (fast variant)...")
        start = time.time()
        response = requests.post(
            "http://localhost:3001/inference",
            json={
                "function": "chat",
                "variant": "fast",
                "input": {
                    "messages": [
                        {"role": "user", "content": "Say 'Hello from TensorZero!' in 5 words or less."}
                    ]
                }
            }
        )
        elapsed = time.time() - start

        if response.status_code == 200:
            result = response.json()
            print(f"  ✅ Response ({elapsed:.1f}s): {result.get('output', result)}")
        else:
            print(f"  ⚠️  Response code {response.status_code}: {response.text}")

        # Test code generation
        print("  Testing code generation...")
        start = time.time()
        response = requests.post(
            "http://localhost:3001/inference",
            json={
                "function": "code_gen",
                "variant": "default",
                "input": {
                    "messages": [
                        {"role": "user", "content": "Write a one-line Python function to multiply two numbers."}
                    ]
                }
            }
        )
        elapsed = time.time() - start

        if response.status_code == 200:
            result = response.json()
            print(f"  ✅ Code ({elapsed:.1f}s): {result.get('output', result)}")
        else:
            print(f"  ⚠️  Response code {response.status_code}: {response.text}")

        return True
    except Exception as e:
        print(f"  ❌ TensorZero error: {e}")
        print("     Start with: docker-compose -f docker-compose.yml -f docker-compose-ollama.yml up tensorzero clickhouse")
        return False

def test_streaming():
    """Test streaming with LiteLLM"""
    print("\nTesting streaming with LiteLLM...")
    try:
        client = OpenAI(
            api_key="ollama-local-key",
            base_url="http://localhost:4000"
        )

        print("  Streaming response: ", end="", flush=True)
        stream = client.chat.completions.create(
            model="fast",
            messages=[
                {"role": "user", "content": "Count from 1 to 5 slowly."}
            ],
            stream=True,
            max_tokens=100
        )

        for chunk in stream:
            content = chunk.choices[0].delta.content
            if content:
                print(content, end="", flush=True)
        print("\n  ✅ Streaming works!")
        return True
    except Exception as e:
        print(f"\n  ❌ Streaming error: {e}")
        return False

def main():
    print("=" * 50)
    print("Ollama Integration Test Suite")
    print("=" * 50)

    # Run tests
    results = []
    results.append(("Ollama Direct", test_ollama_direct()))

    if results[0][1]:  # Only test proxies if Ollama is running
        results.append(("LiteLLM Proxy", test_litellm()))
        results.append(("TensorZero Gateway", test_tensorzero()))

        if results[1][1]:  # Test streaming if LiteLLM works
            results.append(("Streaming", test_streaming()))

    # Summary
    print("\n" + "=" * 50)
    print("Test Summary:")
    print("=" * 50)

    all_passed = True
    for name, passed in results:
        status = "✅ PASSED" if passed else "❌ FAILED"
        print(f"{name:20} {status}")
        if not passed:
            all_passed = False

    print("=" * 50)

    if all_passed:
        print("\n🎉 All tests passed! Your Ollama setup is working perfectly.")
        print("\nYou can now use:")
        print("- LiteLLM at http://localhost:4000")
        print("- TensorZero at http://localhost:3001")
        print("\nAvailable models:")
        print("- gemma3-27b (smart) - Best quality")
        print("- gemma3-12b (fast) - Good balance")
        print("- qwen3-coder (coder) - For coding tasks")
    else:
        print("\n⚠️  Some tests failed. Check the errors above for troubleshooting.")
        print("\nQuick fixes:")
        print("1. Start Ollama: ollama serve")
        print("2. Start proxies: cd starter/product/infra && docker-compose -f docker-compose.yml -f docker-compose-ollama.yml up")

    return 0 if all_passed else 1

if __name__ == "__main__":
    sys.exit(main())