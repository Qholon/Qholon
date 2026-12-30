import { Injectable, NestMiddleware, ForbiddenException } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import * as crypto from 'crypto';

@Injectable()
export class CsrfMiddleware implements NestMiddleware {
  private readonly CSRF_TOKEN_LENGTH = 32;
  private readonly CSRF_HEADER = 'x-csrf-token';
  private readonly SESSION_KEY = '__csrf_token';

  use(req: any, res: Response, next: NextFunction) {
    // For GET requests, generate and return token
    if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
      let token = req.session?.[this.SESSION_KEY];
      if (!token) {
        token = crypto.randomBytes(this.CSRF_TOKEN_LENGTH).toString('hex');
        if (req.session) {
          req.session[this.SESSION_KEY] = token;
        }
      }
      res.set('X-CSRF-Token', token);
      return next();
    }

    // For POST, PUT, PATCH, DELETE - validate token
    if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
      const token = req.get(this.CSRF_HEADER) || req.body?.csrfToken;
      const sessionToken = req.session?.[this.SESSION_KEY];

      if (!token || !sessionToken || token !== sessionToken) {
        throw new ForbiddenException('Invalid CSRF token');
      }
    }

    next();
  }
}
