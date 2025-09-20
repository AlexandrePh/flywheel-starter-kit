# Security Policy

## 🔒 Supported Versions

We actively maintain and provide security updates for the following versions:

| Version | Supported          |
| ------- | ------------------ |
| 1.x.x   | ✅ Active support  |
| 0.x.x   | ⚠️ Limited support |

## 🚨 Reporting a Vulnerability

If you discover a security vulnerability, please report it responsibly by following these steps:

### 1. **DO NOT** create a public issue

Please **do not** report security vulnerabilities through public GitHub issues, discussions, or pull requests.

### 2. Report privately

Send your vulnerability report to:
- **Email**: [security@flywheel.ale.space](mailto:security@flywheel.ale.space)
- **Subject**: `[SECURITY] Vulnerability Report - Flywheel Starter Kit`

### 3. Include detailed information

Please include as much information as possible:

- **Type of vulnerability** (e.g., XSS, SQL injection, authentication bypass)
- **Affected components** (specific files, endpoints, or features)
- **Steps to reproduce** the vulnerability
- **Impact assessment** (what an attacker could achieve)
- **Potential fix** (if you have suggestions)
- **Your contact information** for follow-up questions

### 4. What to expect

- **Acknowledgment**: We'll acknowledge your report within 48 hours
- **Investigation**: We'll investigate and provide an initial assessment within 5 business days
- **Updates**: We'll keep you informed of our progress
- **Resolution**: We'll work to fix the issue as quickly as possible
- **Credit**: We'll publicly credit you for the discovery (unless you prefer to remain anonymous)

## 🛡️ Security Best Practices

### For Users

When using the Flywheel Starter Kit:

#### Environment Variables
- **Never commit `.env` files** with real API keys or secrets
- Use `.env.example` files as templates only
- Rotate API keys regularly
- Use environment-specific secrets management

#### Dependencies
- Keep dependencies up to date using `npm audit`
- Review dependency licenses and security advisories
- Use `npm ci` in production environments

#### Docker & Containers
- Don't run containers as root
- Use specific image versions, not `latest`
- Scan images for vulnerabilities
- Keep base images updated

#### Database Security
- Use strong passwords and rotate them regularly
- Enable SSL/TLS for database connections
- Limit database user permissions
- Regular backups with encryption

### For Contributors

When contributing to the project:

#### Code Security
- **Input validation**: Validate and sanitize all user inputs
- **SQL injection**: Use parameterized queries
- **XSS protection**: Sanitize output and use CSP headers
- **Authentication**: Implement secure session management
- **Authorization**: Verify permissions for all operations

#### API Security
- Use HTTPS for all API communications
- Implement rate limiting
- Validate request schemas
- Use proper authentication and authorization
- Log security events

#### File Security
- Validate file uploads (type, size, content)
- Store uploaded files outside web root
- Scan uploaded files for malware
- Use content delivery networks (CDN) when possible

## 🔐 Security Features

### Built-in Security

The starter kit includes several security features:

#### Frontend Security
- **CSP headers** in Next.js applications
- **CSRF protection** for forms
- **XSS protection** with React's built-in escaping
- **Secure cookies** configuration
- **HTTPS enforcement** in production

#### Backend Security
- **Input validation** with Zod schemas
- **Rate limiting** middleware
- **Helmet.js** for security headers
- **JWT token** validation
- **Database query** parameterization

#### Infrastructure Security
- **Environment isolation** with Docker
- **Secrets management** with environment variables
- **SSL/TLS** termination at load balancer
- **Network security** with proper firewall rules

### Security Headers

All applications should implement these security headers:

```javascript
// Next.js security headers
const securityHeaders = [
  {
    key: 'X-DNS-Prefetch-Control',
    value: 'on'
  },
  {
    key: 'Strict-Transport-Security',
    value: 'max-age=31536000; includeSubDomains; preload'
  },
  {
    key: 'X-XSS-Protection',
    value: '1; mode=block'
  },
  {
    key: 'X-Frame-Options',
    value: 'SAMEORIGIN'
  },
  {
    key: 'X-Content-Type-Options',
    value: 'nosniff'
  },
  {
    key: 'Referrer-Policy',
    value: 'origin-when-cross-origin'
  },
  {
    key: 'Content-Security-Policy',
    value: "default-src 'self'; script-src 'self' 'unsafe-eval' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' data:;"
  }
]
```

## 🚫 Known Security Considerations

### Development vs Production

#### Development Mode
- Debug information may be exposed
- Hot reloading can expose source code
- Development databases may have weak credentials
- HTTPS might be disabled

#### Production Mode
- All debug information should be disabled
- Source maps should not be accessible
- Strong authentication required
- HTTPS enforced
- Monitoring and alerting enabled

### Third-Party Dependencies

#### LLM Proxies
- API keys are transmitted to third-party services
- Logs may contain sensitive data
- Rate limits apply from providers
- Consider data residency requirements

#### Database Connections
- Use connection pooling with limits
- Enable SSL/TLS for connections
- Rotate database credentials regularly
- Monitor for unusual connection patterns

## 📊 Security Monitoring

### Recommended Monitoring

- **Application logs** for security events
- **Failed authentication** attempts
- **Unusual API usage** patterns
- **Database query** performance and errors
- **File upload** activities
- **Environment variable** access

### Security Tools

Consider integrating these security tools:

- **SAST**: Static application security testing
- **DAST**: Dynamic application security testing
- **Dependency scanning**: npm audit, Snyk, Dependabot
- **Container scanning**: Docker Security Scanning
- **Runtime protection**: WAF, rate limiting

## 🆘 Emergency Response

### In Case of a Security Incident

1. **Immediate Response**
   - Document the incident
   - Assess the impact
   - Contain the threat
   - Notify stakeholders

2. **Investigation**
   - Preserve evidence
   - Analyze logs
   - Identify root cause
   - Document findings

3. **Recovery**
   - Apply fixes
   - Test solutions
   - Deploy patches
   - Monitor for recurrence

4. **Post-Incident**
   - Update security measures
   - Improve monitoring
   - Train team members
   - Update documentation

## 📞 Contact Information

For security-related questions or concerns:

- **Security Email**: [security@flywheel.ale.space](mailto:security@flywheel.ale.space)
- **General Issues**: [GitHub Issues](https://github.com/AlexandrePh/flywheel-starter-kit/issues)
- **Security Discussions**: [GitHub Security Advisories](https://github.com/AlexandrePh/flywheel-starter-kit/security/advisories)

## 🏆 Security Credits

We would like to thank the following individuals for responsibly disclosing security vulnerabilities:

- *No vulnerabilities reported yet*

---

**Thank you for helping keep Flywheel Starter Kit secure! 🔒**