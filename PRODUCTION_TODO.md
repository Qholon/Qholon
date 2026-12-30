# Production Readiness Todo List

## Phase 1: Security Middleware Integration (CRITICAL - Start Here)

### Task 1: Register Security Services in auth.module.ts
- [ ] Import PasswordValidationService in auth.module.ts providers
- [ ] Import RateLimiterService in common services
- [ ] Verify password validation is injected in AuthService
- [ ] Status: Services created but not registered

### Task 2: Integrate Global Middleware in app.module.ts
- [ ] Import RateLimitMiddleware
- [ ] Import CsrfMiddleware
- [ ] Implement configure() method in AppModule
- [ ] Register middleware order: Helmet → CORS → CSRF → RateLimit
- [ ] Add session middleware for CSRF token storage (connect-session-sequelize or equivalent)
- [ ] Test middleware loading with console logs

**Code Example**:
```typescript
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(CsrfMiddleware)
      .forRoutes('*')
      .apply(RateLimitMiddleware)
      .forRoutes('api/*');
  }
}
```

### Task 3: Update JWT Strategy for Cookie Support
- [ ] File: `server/src/modules/auth/strategies/jwt.strategy.ts`
- [ ] Extract token from httpOnly cookie (req.cookies.accessToken)
- [ ] Fallback to Authorization header if cookie not present
- [ ] Add console logs for debugging
- [ ] Test both extraction methods

**Code Changes Needed**:
```typescript
async validate(payload: any) {
  // Extract from cookie or header
  return {
    id: payload.id,
    email: payload.email,
    role: payload.role,
  };
}
```

---

## Phase 2: Frontend Authentication Updates

### Task 4: Update All 11 Pages to Use New API Hook
- [ ] src/pages/Dashboard.tsx - Use useApi hook
- [ ] src/pages/Contacts.tsx - Add CSRF token to forms
- [ ] src/pages/Leads.tsx - Use useApi hook
- [ ] src/pages/Opportunities.tsx - Use useApi hook
- [ ] src/pages/Orders.tsx - Use useApi hook
- [ ] src/pages/Invoices.tsx - Use useApi hook
- [ ] src/pages/Products.tsx - Use useApi hook
- [ ] src/pages/Inventory.tsx - Use useApi hook
- [ ] src/pages/Suppliers.tsx - Use useApi hook
- [ ] src/pages/Users.tsx - Use useApi hook
- [ ] src/pages/Analytics.tsx - Use useApi hook

**Pattern**:
```typescript
const { useApi } = require('@/hooks/useApi');
const api = useApi();
const data = await api.get('/endpoint');
```

### Task 5: Frontend Environment Configuration
- [ ] Create .env.local file in root directory
- [ ] Set VITE_API_URL=http://localhost:4000/api (dev)
- [ ] Verify Vite reads .env files automatically
- [ ] Test API URL in browser console (import.meta.env.VITE_API_URL)
- [ ] Update AuthContext to use getApiUrl() from env.ts

### Task 6: Test AuthContext with httpOnly Cookies
- [ ] Start backend on localhost:4000
- [ ] Start frontend on localhost:5173
- [ ] Register new user through Auth.tsx
- [ ] Verify cookies appear in browser DevTools → Application → Cookies
- [ ] Verify localStorage is empty (no tokens stored there)
- [ ] Test logout clears cookies
- [ ] Test page refresh maintains session via cookies

---

## Phase 3: Backend Authentication & Session Management

### Task 7: Implement Session Middleware
- [ ] Install express-session: `npm install express-session`
- [ ] Configure session storage (Redis or in-memory for dev)
- [ ] Register SessionMiddleware before CSRF in app.module.ts
- [ ] Test CSRF tokens are stored in session

### Task 8: Implement Refresh Token Invalidation
- [ ] Update refresh token logic to blacklist old tokens
- [ ] Store refresh tokens in Redis with expiration
- [ ] Detect token reuse (security indicator)
- [ ] Log suspicious activity (token reuse attempts)

### Task 9: Add Account Lockout Protection
- [ ] Track failed login attempts per email
- [ ] Lock account after 5 failed attempts
- [ ] Unlock after 15 minutes or manual admin unlock
- [ ] Send email notification on lockout

---

## Phase 4: Error Handling & Response Security

### Task 10: Secure Error Responses
- [ ] Audit all exception filters in server/src/common/filters/
- [ ] Ensure generic error messages for auth failures
- [ ] Never expose system details in error responses
- [ ] Log detailed errors server-side with error IDs
- [ ] Return error codes in responses for client-side i18n

**Pattern**:
```typescript
// ❌ Don't do this
throw new UnauthorizedException('User not found with email: ' + email);

// ✅ Do this
throw new UnauthorizedException('Invalid credentials');
// Log detailed error server-side
this.logger.error(`User not found: ${email}`, 'AuthService');
```

### Task 11: Add Request/Response Logging
- [ ] Create RequestLoggingMiddleware
- [ ] Log request method, path, IP, user ID, response status
- [ ] Exclude sensitive endpoints (password reset, etc.)
- [ ] Sanitize request body (remove passwords, tokens)

---

## Phase 5: API Documentation & Contracts

### Task 12: Update Swagger Documentation
- [ ] Add @ApiBearerAuth() to all protected endpoints
- [ ] Document CSRF token requirement
- [ ] Document rate limit headers
- [ ] Document error response schemas
- [ ] Hide Swagger UI in production

### Task 13: API Contract Testing
- [ ] Create API contract tests for authentication flow
- [ ] Test register → login → refresh → logout flow
- [ ] Verify token expiration behavior
- [ ] Test CSRF validation on mutations

---

## Phase 6: Database & Data Security

### Task 14: Implement Database Encryption
- [ ] Identify PII fields (email, phone, address)
- [ ] Use database encryption or application-level encryption
- [ ] Create migration for existing data
- [ ] Test encrypted fields still queryable

### Task 15: Verify Database Connection Security
- [ ] Confirm SSL is used in production
- [ ] Test database connection pooling limits
- [ ] Verify connection timeouts are set
- [ ] Monitor active connections

---

## Phase 7: Testing & Verification

### Task 16: Security Testing
- [ ] Test XSS injection on all form inputs
- [ ] Test SQL injection with parameterized queries verification
- [ ] Test CSRF validation (remove token, verify 403)
- [ ] Test rate limiting (exceed limit, verify 429)
- [ ] Test unauthorized access to protected endpoints
- [ ] Test weak password rejection

**Quick Commands**:
```bash
# Test rate limiting
for i in {1..101}; do curl http://localhost:4000/api/test; done

# Test CSRF (should get 403)
curl -X POST http://localhost:4000/api/endpoint \
  -H "Content-Type: application/json" \
  -d '{"data":"test"}'

# Test weak password
curl -X POST http://localhost:4000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"weak"}'
```

### Task 17: End-to-End Authentication Flow Testing
- [ ] User Registration → Email Verification (if enabled)
- [ ] User Login → Token in Cookie (verify httpOnly)
- [ ] Access Protected Resource with Token
- [ ] Token Refresh → New Cookie
- [ ] User Logout → Cookies Cleared
- [ ] Access Protected Resource without Token → 401

### Task 18: Load Testing
- [ ] Simulate 100 concurrent users
- [ ] Monitor rate limiting under load
- [ ] Check database connection pool exhaustion
- [ ] Verify error handling under stress
- [ ] Measure response times

---

## Phase 8: Deployment Preparation

### Task 19: Environment Configuration
- [ ] Create production .env file
- [ ] Generate strong secrets (JWT_SECRET, etc.)
- [ ] Update database connection for production
- [ ] Configure Redis for production
- [ ] Set LOG_LEVEL=error for production

### Task 20: Build & Deployment
- [ ] Backend: `npm run build`
- [ ] Frontend: `npm run build`
- [ ] Verify no TypeScript errors
- [ ] Verify no console.log in production code
- [ ] Create Docker images if needed

### Task 21: Pre-Production Deployment Checklist
- [ ] Run OWASP ZAP security scan
- [ ] Run Snyk dependency audit: `npm audit`
- [ ] Verify all environment variables are set
- [ ] Test complete authentication flow
- [ ] Verify HTTPS is configured
- [ ] Test rate limiting is active
- [ ] Verify monitoring is enabled

---

## Phase 9: Monitoring & Maintenance

### Task 22: Set Up Monitoring
- [ ] Configure error tracking (Sentry)
- [ ] Set up performance monitoring (New Relic, DataDog)
- [ ] Enable application logs aggregation (ELK, Splunk)
- [ ] Set up uptime monitoring

### Task 23: Create Runbooks
- [ ] Runbook: How to reset user password
- [ ] Runbook: How to respond to security incident
- [ ] Runbook: How to scale database
- [ ] Runbook: How to recover from backup

---

## Execution Order Recommendation

1. **Start with Phase 1** (Middleware Integration) - This is the foundation
2. **Then Phase 2** (Frontend Updates) - Needs to work with new auth
3. **Then Phase 4** (Error Handling) - Security & reliability
4. **Then Phase 7** (Testing) - Verify everything works
5. **Then Phase 8** (Deployment) - Go live

---

## Time Estimates

| Phase | Task Count | Estimated Time |
|-------|-----------|-----------------|
| Phase 1 | 3 | 2-3 hours |
| Phase 2 | 3 | 3-4 hours |
| Phase 3 | 3 | 4-5 hours |
| Phase 4 | 2 | 2-3 hours |
| Phase 5 | 2 | 1-2 hours |
| Phase 6 | 2 | 2-3 hours |
| Phase 7 | 3 | 4-5 hours |
| Phase 8 | 3 | 2-3 hours |
| Phase 9 | 2 | 2-3 hours |
| **TOTAL** | **23** | **~25-31 hours** |

---

## Priority Matrix

### 🔴 Critical (Do First)
1. Task 1-3: Middleware Integration
2. Task 7: Session Middleware
3. Task 17: Authentication Flow Testing

### 🟠 High Priority (Do Early)
1. Task 4-6: Frontend Updates
2. Task 10: Error Response Security
3. Task 16: Security Testing

### 🟡 Medium Priority (Do Mid-Project)
1. Task 8-9: Token Management
2. Task 12-13: API Documentation
3. Task 18: Load Testing

### 🟢 Low Priority (Do Before Launch)
1. Task 14-15: Database Security
2. Task 19-21: Deployment
3. Task 22-23: Monitoring

---

## Success Criteria

- ✅ All 23 tasks completed
- ✅ Zero critical security findings
- ✅ 100% of authentication flow tested
- ✅ Rate limiting active and verified
- ✅ CSRF tokens validated
- ✅ All error responses sanitized
- ✅ Performance under load acceptable
- ✅ Deployment checklist complete

---

## Notes

- Each task has specific success criteria
- Tasks are organized by logical phase but can be parallelized
- Testing should be done continuously, not just in Phase 7
- Security review recommended before final deployment
- Consider hiring external security audit for production release
