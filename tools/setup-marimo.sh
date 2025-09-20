#!/bin/bash

# Setup script for Marimo notebooks in the starter repository
# Run this to set up the notebook environment

set -e

echo "🔧 Setting up Marimo notebook environment..."

# Check if Python is available
if ! command -v python3 &> /dev/null; then
    echo "❌ Python 3 is required but not installed. Please install Python 3 first."
    exit 1
fi

# Create virtual environment if it doesn't exist
if [ ! -d "venv-notebooks" ]; then
    echo "📦 Creating virtual environment..."
    python3 -m venv venv-notebooks
fi

# Activate virtual environment
echo "🔄 Activating virtual environment..."
source venv-notebooks/bin/activate

# Upgrade pip
echo "⬆️ Upgrading pip..."
pip install --upgrade pip

# Install notebook requirements
echo "📚 Installing notebook dependencies..."
pip install -r requirements-notebooks.txt

echo "✅ Marimo setup complete!"
echo ""
echo "🚀 To start using Marimo:"
echo "   1. Activate the environment: source venv-notebooks/bin/activate"
echo "   2. Start Marimo: marimo tutorial intro"
echo "   3. Or create a new notebook: marimo edit notebook-name.py"
echo ""
echo "📖 Marimo documentation: https://docs.marimo.io/"