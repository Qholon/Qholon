# Production Deployment Guide

## Pre-Deployment Security Checklist

### Environment Variables
- [ ] Create `.env` file with production values (DO NOT commit)
- [ ] Change `JWT_SECRET` to a strong random string (minimum 32 characters)
- [ ] Change `REFRESH_TOKEN_SECRET` to a different strong random string
- [ ] Set `DATABASE_URL` with production database connection string
- [ ] Update `FRONTEND_URL` to your production domain (for CORS)
- [ ] Set `REDIS_URL` for production Redis instance
- [ ] Generate strong `ENCRYPTION_KEY` for sensitive data

### Database Security
- [ ] PostgreSQL instance is running with strong credentials
- [ ] Database is behind a firewall/VPC (not publicly accessible)
- [ ] Enable SSL connections to database
- [ ] Create read-only database user for analytics/reporting
- [ ] Set `DATABASE_POOL_MIN=5` and `DATABASE_POOL_MAX=20` in .env
- [ ] Enable database backups with encryption
- [ ] Test database connection with production URL

### Backend Configuration
- [ ] Set `NODE_ENV=production`
- [ ] Set `LOG_LEVEL=error` to reduce logging overhead
- [ ] Verify Helmet CSP directives match your domain
- [ ] Confirm CORS whitelist includes only production domains
- [ ] Enable rate limiting: `RATE_LIMIT_WINDOW_MS=900000`, `RATE_LIMIT_MAX_REQUESTS=100`
- [ ] Set password complexity requirements in .env
- [ ] Configure email service credentials for password resets

### Frontend Configuration
- [ ] Build with `npm run build`
- [ ] Set `VITE_ENV=production`
- [ ] Set `VITE_API_URL` to backend API endpoint
- [ ] Enable `VITE_COOKIE_SECURE=true` for HTTPS-only cookies
- [ ] Set `VITE_COOKIE_SAME_SITE=Strict`
- [ ] Disable source maps in production build
- [ ] Enable gzip compression on web server

### Infrastructure Security
- [ ] Enable HTTPS with valid SSL certificate
- [ ] Configure HTTPS redirect middleware
- [ ] Set HSTS header with long max-age (e.g., 31536000 for 1 year)
- [ ] Enable WAF (Web Application Firewall) if available
- [ ] Set up DDoS protection
- [ ] Configure HTTP security headers
- [ ] Enable request logging and monitoring

### API Security
- [ ] Verify rate limiting is active
- [ ] Confirm CSRF protection middleware is enabled
- [ ] Test password validation with weak passwords
- [ ] Verify JWT token expiration (7 days access, 30 days refresh)
- [ ] Confirm input validation and sanitization is working
- [ ] Test error responses don't expose sensitive information

### Authentication Security
- [ ] Verify passwords are hashed with bcrypt (12+ rounds)
- [ ] Confirm refresh tokens are invalidated on logout
- [ ] Test session timeout after inactivity
- [ ] Verify 2FA is enabled if required
- [ ] Set secure cookie flags (httpOnly, Secure, SameSite)

### Monitoring & Logging
- [ ] Set up centralized logging (e.g., ELK stack, Datadog)
- [ ] Configure alerting for suspicious activity
- [ ] Monitor error rates and performance metrics
- [ ] Set up automated backups
- [ ] Configure log retention policies

## Deployment Steps

### Backend Deployment

```bash
# 1. Install dependencies
cd server
npm install

# 2. Build TypeScript
npm run build

# 3. Run migrations (if using Typeorm)
npm run typeorm:run-migrations

# 4. Start production server
NODE_ENV=production npm start
```

### Frontend Deployment

```bash
# 1. Install dependencies
npm install

# 2. Build for production
npm run build

# 3. Deploy dist folder to CDN or web server
# For serving from same domain as API:
# Copy dist contents to web server root with gzip compression enabled
```

### Docker Deployment

```bash
# Build Docker images
docker build -t myapp-backend server/
docker build -t myapp-frontend .

# Run with docker-compose
docker-compose -f docker-compose.prod.yml up -d
```

## Post-Deployment Verification

1. **Test Authentication Flow**
   ```bash
   # Register new user
   POST /api/auth/register
   # Login
   POST /api/auth/login
   # Verify CSRF token is returned
   GET /api/auth/csrf
   # Test refresh token
   POST /api/auth/refresh-token
   ```

2. **Test Rate Limiting**
   ```bash
   # Make rapid requests and verify rate limiting kicks in
   for i in {1..101}; do curl http://localhost/api/test; done
   # Should get 429 Too Many Requests after 100 requests
   ```

3. **Verify Security Headers**
   ```bash
   curl -I https://yourdomain.com
   # Should include:
   # - Strict-Transport-Security
   # - Content-Security-Policy
   # - X-Frame-Options: deny
   # - X-Content-Type-Options: nosniff
   ```

4. **Test CSRF Protection**
   ```bash
   # GET to get CSRF token, then POST with token
   # Try POST without token - should get 403 Forbidden
   ```

5. **Verify HTTPS Redirect**
   ```bash
   curl -I http://yourdomain.com
   # Should redirect to https://
   ```

## Monitoring in Production

### Key Metrics to Track
- API response times
- Error rates by endpoint
- Authentication success/failure rates
- Rate limit violations
- Database query performance
- Server CPU and memory usage
- Disk space usage

### Alerting Thresholds
- Error rate > 5% for 5 minutes
- API response time > 5 seconds
- Database connection pool exhausted
- Rate limit violations > 100/hour
- Failed login attempts > 10/5min from same IP
- Disk usage > 80%

## Rollback Plan

If issues occur after deployment:

1. **Immediate Rollback**
   ```bash
   # Revert to previous Docker image
   docker-compose -f docker-compose.prod.yml down
   docker pull myapp-backend:previous-tag
   docker-compose -f docker-compose.prod.yml up -d
   ```

2. **Database Rollback**
   - Restore from recent backup
   - Document any data loss

3. **Frontend Rollback**
   - Revert to previous build in CDN
   - Clear browser cache and CDN cache

## Additional Resources

- [OWASP Deployment Checklist](https://owasp.org/)
- [Node.js Security Best Practices](https://nodejs.org/en/docs/guides/security/)
- [PostgreSQL Security](https://www.postgresql.org/docs/current/sql-syntax.html)
