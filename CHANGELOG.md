# Changelog

All notable changes to the Flywheel Starter Kit will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
- Initial open source release
- Comprehensive README with setup instructions
- MIT License for open source distribution
- Contributing guidelines for external contributors
- Security policy and vulnerability reporting process
- Comprehensive .gitignore for Node.js, Python, Go, and general development

### Changed
- Renamed all `.env` files to `.env.example` for security
- Updated documentation for external contributor clarity
- Cleaned up repository structure for public consumption

### Security
- Audited and removed any sensitive information
- Added security best practices documentation
- Implemented secure environment variable handling

## [1.0.0] - 2024-12-20

### Added
- **Production Applications**
  - Sharpi Orders: Natural language order processing system
  - Next.js 14 with App Router, TypeScript, and Tailwind CSS
  - PostgreSQL + Redis integration with Docker setup

- **Discovery Projects**
  - Sales Kanban POC: Interactive drag-and-drop sales pipeline
  - DnD Kit integration with Zustand state management

- **LLM Proxy Infrastructure**
  - LiteLLM: Unified API for 100+ LLM providers
  - TensorZero: Enterprise LLM gateway with observability
  - Pre-configured Docker setups with environment templates

- **Development Tools**
  - AI agent configurations and templates
  - Marimo notebooks for data analysis
  - Comprehensive Docker infrastructure

- **Documentation**
  - Frontend setup guides with Next.js best practices
  - Complete technology stack documentation
  - Architecture principles and development standards

### Features
- **Scalable Architecture**: Microservices with event-driven communication
- **Type Safety**: TypeScript throughout with strict configuration
- **Modern Frontend**: Shadcn/ui components with Tailwind CSS
- **AI Integration**: Built-in LLM proxy services for AI-driven features
- **Development Workflow**: AI-assisted development with rapid prototyping
- **Database Support**: PostgreSQL with Redis caching
- **Container Ready**: Full Docker and Docker Compose support

---

## Versioning Strategy

- **Major versions** (1.0.0): Breaking changes to APIs or major architectural changes
- **Minor versions** (1.1.0): New features, significant improvements, new example applications
- **Patch versions** (1.0.1): Bug fixes, documentation updates, minor improvements

## Release Notes

Each release includes:
- New features and improvements
- Bug fixes and security updates
- Breaking changes (if any)
- Migration guides (when needed)
- Updated documentation

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines on how to contribute to this project.

## Security

Security vulnerabilities should be reported according to our [Security Policy](SECURITY.md).