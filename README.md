# Flywheel Starter Kit

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg?style=flat-square)](http://makeapullrequest.com)

A comprehensive starter kit for building modern, AI-driven applications following Flywheel principles. This repository provides production-ready templates, development tools, and best practices for creating scalable software systems.

## 🚀 Features

- **Production-Ready Templates** - Full-stack applications with Next.js, TypeScript, and modern tooling
- **AI-Driven SDLC** - Framework for AI-assisted development workflows
- **LLM Proxy Infrastructure** - Pre-configured LiteLLM and TensorZero setups
- **Microservices Architecture** - Go and Python service templates
- **Data Analysis Tools** - Marimo notebooks for interactive data exploration
- **Modern Frontend Stack** - Next.js 14, Tailwind CSS, Shadcn/ui components
- **Database & Caching** - PostgreSQL and Redis configurations
- **Development Tools** - Comprehensive tooling for rapid prototyping

## 📁 Project Structure

```
starter/
├── docs/                    # 📚 Documentation and guides
│   ├── FRONTEND_SETUP.md   # Frontend application setup guide
│   └── NEXTJS_STACK.md     # Complete Next.js technology stack documentation
├── product/                 # 🏭 Production-ready application templates
│   ├── apps/               # Application services
│   ├── contracts/          # API specifications
│   └── infra/              # Infrastructure configurations
├── discovery/              # 🔬 Experimental projects and POCs
│   └── projects/           # Individual discovery projects
├── tools/                  # 🛠️ Development tools and utilities
│   ├── agents/            # AI agent configurations
│   └── llm-proxies/       # LLM proxy setups (LiteLLM, TensorZero)
└── schemas/               # 📋 Shared data schemas
```

## ⚡ Quick Start

### Prerequisites

- **Node.js** 18+ and npm/pnpm
- **Docker** and Docker Compose
- **Git** for version control
- **PostgreSQL** (or use Docker setup)
- **Redis** (or use Docker setup)

### 1. Clone and Setup

```bash
git clone https://github.com/AlexandrePh/flywheel-starter-kit.git
cd flywheel-starter-kit
```

### 2. Choose Your Starting Point

#### Option A: Production Application (Sharpi Orders)
```bash
cd product/apps/web
npm install
npm run dev
```

#### Option B: Discovery Project (Sales Kanban)
```bash
cd discovery/projects/EXP-2024-001-sales-kanban/spikes/poc-v1
npm install
npm run dev
```

#### Option C: LLM Proxy Setup
```bash
cd tools/llm-proxies
# Copy and configure environment files
cp litellm/.env.example.new litellm/.env
cp tensorzero/.env.example.new tensorzero/.env
# Edit with your API keys, then:
docker-compose up
```

### 3. Follow Setup Guides

- **[Frontend Setup Guide](docs/FRONTEND_SETUP.md)** - Detailed Next.js application setup
- **[Next.js Stack Documentation](docs/NEXTJS_STACK.md)** - Complete technology stack overview

## 🏗️ Example Applications

### 1. Sharpi Orders - Natural Language Order Processing
**Location:** `product/apps/web`

A production-ready application demonstrating:
- Next.js 14 with App Router
- PostgreSQL + Redis integration
- Event-driven architecture
- Natural language processing for orders

**Features:**
- Type-safe API contracts
- Real-time order processing
- Scalable microservices architecture

### 2. Sales Kanban POC - Interactive Sales Pipeline
**Location:** `discovery/projects/EXP-2024-001-sales-kanban/spikes/poc-v1`

An experimental drag-and-drop sales management system:
- DnD Kit for smooth interactions
- Zustand for state management
- Responsive design with Tailwind CSS

## 🛠️ Development Tools

### LLM Proxies

The starter kit includes pre-configured LLM proxy solutions:

#### LiteLLM
- **Purpose**: Unified API for multiple LLM providers
- **Location**: `tools/llm-proxies/litellm/`
- **Features**: Load balancing, fallback providers, cost tracking

#### TensorZero
- **Purpose**: Advanced LLM gateway with observability
- **Location**: `tools/llm-proxies/tensorzero/`
- **Features**: A/B testing, model routing, analytics

### AI Agents
- **Location**: `tools/agents/`
- Pre-configured agent templates for common development tasks

## 📊 Data Analysis

### Marimo Notebooks
Interactive notebooks for data exploration and analysis:

```bash
# Setup Marimo environment
./tools/setup-marimo.sh
source venv-notebooks/bin/activate

# Create a new notebook
marimo edit my-analysis.py

# Run interactive tutorial
marimo tutorial intro
```

**Features:**
- Reactive execution - cells auto-run when dependencies change
- Git-friendly - notebooks are stored as Python files
- Interactive UI elements for dynamic analysis
- Database connectivity for live data exploration
- **Location**: `discovery/projects/*/notebooks/`

## 🎯 Architecture Principles

### Frontend Standards
- **Src Folder Pattern** - Organized source code structure
- **TypeScript First** - Type safety throughout
- **Component-Driven** - Reusable UI components
- **Path Aliases** - Clean import statements (`@/components`)

### Backend Standards
- **Contract-First APIs** - OpenAPI/AsyncAPI specifications
- **Event-Driven Architecture** - Scalable service communication
- **Microservices** - Loosely coupled service design
- **Database Patterns** - Optimized data access patterns

### Development Workflow
- **AI-Assisted Development** - LLM integration for coding assistance
- **Rapid Prototyping** - Quick POC to production pipeline
- **Incremental Delivery** - Feature flags and gradual rollouts

## 🚀 Deployment

### Docker Support
All applications include Docker configurations:
```bash
docker-compose up --build
```

### Environment Configuration
Each application includes:
- `.env.example` files with required variables
- Docker environment configurations
- Production deployment guides

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for details.

### Quick Contribution Steps
1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Follow our coding standards
4. Add tests for new functionality
5. Submit a pull request

### Development Standards
- Follow the established folder structure
- Use TypeScript with strict mode
- Include comprehensive documentation
- Add tests for new features
- Follow semantic versioning

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🔗 Resources

- **[Frontend Setup Documentation](docs/FRONTEND_SETUP.md)** - Detailed setup guide
- **[Sharpi Orders Documentation](product/README.md)** - Production app example
- **[Flywheel Principles](https://flywheel.ale.space/)** - Core development philosophy

## 🆘 Support

- **Issues**: [GitHub Issues](https://github.com/AlexandrePh/flywheel-starter-kit/issues)
- **Discussions**: [GitHub Discussions](https://github.com/AlexandrePh/flywheel-starter-kit/discussions)
- **Documentation**: [docs/](docs/) directory

## 🌟 Acknowledgments

This starter kit builds upon the collective wisdom of the open source community and modern web development practices. Special thanks to:

- Next.js team for the excellent framework
- Tailwind CSS for utility-first styling
- Shadcn/ui for beautiful component patterns
- The AI/LLM community for pushing the boundaries of development tools

---

**Happy coding! 🎉**