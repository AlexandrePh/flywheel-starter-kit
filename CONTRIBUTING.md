# Contributing to Flywheel Starter Kit

We love your input! We want to make contributing to this project as easy and transparent as possible, whether it's:

- Reporting a bug
- Discussing the current state of the code
- Submitting a fix
- Proposing new features
- Becoming a maintainer

## 🚀 Quick Start for Contributors

1. **Fork** the repository
2. **Clone** your fork: `git clone https://github.com/YOUR_USERNAME/flywheel-starter-kit.git`
3. **Create** a branch: `git checkout -b feature/amazing-feature`
4. **Make** your changes
5. **Test** thoroughly
6. **Submit** a pull request

## 📋 Development Process

We use GitHub to host code, track issues and feature requests, and accept pull requests.

### Pull Request Process

1. **Update documentation** if needed
2. **Add tests** for new functionality
3. **Ensure tests pass** and code follows style guidelines
4. **Update the README.md** with details of changes if applicable
5. **Reference any issues** that the PR addresses

### Code Style

- **TypeScript**: Use strict mode, prefer explicit types
- **Naming**: Use descriptive names for variables, functions, and files
- **File Structure**: Follow the established folder patterns
- **Imports**: Use path aliases (`@/components`) where configured
- **Comments**: Write clear, concise comments for complex logic

## 🎯 Project Structure Guidelines

### Discovery Projects
- Use **EXP-YYYY-XXX** format for experiment IDs
- Include clear **hypothesis** and **success criteria** in README
- Follow the **template-project** structure
- Document **findings** and **next steps**

### Production Code
- Write **comprehensive tests**
- Include **API documentation** (OpenAPI/AsyncAPI)
- Add **observability** (logging, metrics, tracing)
- Follow **security best practices**
- Implement **graceful error handling**

## 🧪 Testing Guidelines

### Unit Tests
- Write tests for **all public functions**
- Use **descriptive test names**
- Cover **edge cases** and **error conditions**
- Mock **external dependencies**

### Integration Tests
- Test **API endpoints** end-to-end
- Verify **database interactions**
- Test **service integrations**

### Frontend Tests
- Test **component behavior**
- Verify **user interactions**
- Test **responsive design**
- Include **accessibility checks**

## 🔧 Tool-Specific Guidelines

### Next.js Applications
- Use **App Router** for new projects
- Implement **TypeScript strict mode**
- Follow **file-based routing** conventions
- Use **Server Components** where appropriate
- Include **loading states** and **error boundaries**

### Marimo Notebooks
- Name files: **YYYY-MM-DD-description.py**
- Use **reactive cells** effectively
- Include **interactive elements** where helpful
- Document **data sources** and **assumptions**
- Export to **HTML** for sharing results

### Microservices (Go/Python)
- Follow **12-factor app** principles
- Implement **health checks**
- Use **structured logging**
- Include **OpenAPI specifications**
- Handle **graceful shutdowns**

## 🔒 Security Guidelines

### Secrets Management
- **Never commit** secrets or API keys
- Use **.env.example** files for documentation
- Implement **secrets rotation** for production
- Use **environment-specific** configurations

### Input Validation
- **Validate all user inputs**
- Use **TypeScript types** for compile-time checking
- Implement **rate limiting** for APIs
- **Sanitize** data before database operations

## 🐛 Bug Reports

Use GitHub Issues with the bug report template.

## 💡 Feature Requests

Use GitHub Issues with the feature request template.

## 📄 License

By contributing, you agree that your contributions will be licensed under the MIT License.

---

**Thank you for contributing to Flywheel Starter Kit! 🎉**