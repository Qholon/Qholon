import { Injectable, NestMiddleware, HttpException, HttpStatus } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { RateLimiterService } from '@common/services/rate-limiter.service';

@Injectable()
export class RateLimitMiddleware implements NestMiddleware {
  constructor(private rateLimiter: RateLimiterService) {}

  use(req: Request, res: Response, next: NextFunction) {
    // Get identifier: IP address or user ID
    const identifier = (req.user as any)?.id || req.ip || 'unknown';

    if (!this.rateLimiter.isAllowed(identifier)) {
      const resetTime = this.rateLimiter.getResetTime(identifier);
      res.set('Retry-After', String(Math.ceil((resetTime - Date.now()) / 1000)));
      throw new HttpException('Too many requests, please try again later', HttpStatus.TOO_MANY_REQUESTS);
    }

    // Add rate limit info to response headers
    res.set('X-RateLimit-Remaining', String(this.rateLimiter.getRemainingRequests(identifier)));
    res.set('X-RateLimit-Reset', String(this.rateLimiter.getResetTime(identifier)));

    next();
  }
}
