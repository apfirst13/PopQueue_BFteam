import { rateLimit, RateLimitRequestHandler } from 'express-rate-limit';
import { Request, Response } from 'express';
import { config } from '../config/env.js';

export interface LoginRateLimitOptions {
  windowMs?: number;
  max?: number;
}

export const LOGIN_RATE_LIMIT_MESSAGE =
  'Too many login attempts from this IP, please try again after 15 minutes';

/**
 * Creates a per-IP brute-force rate limiter for POST /api/auth/login.
 */
export function createLoginRateLimiter(
  options: LoginRateLimitOptions = {},
): RateLimitRequestHandler {
  const windowMs = options.windowMs ?? config.RATE_LIMIT_WINDOW_MS;
  const max = options.max ?? config.RATE_LIMIT_MAX;

  return rateLimit({
    windowMs,
    limit: max,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req: Request, res: Response) => {
      const rateLimitInfo = (
        req as Request & { rateLimit?: { resetTime?: Date } }
      ).rateLimit;
      const retryAfterSeconds = rateLimitInfo?.resetTime
        ? Math.max(1, Math.ceil((rateLimitInfo.resetTime.getTime() - Date.now()) / 1000))
        : Math.max(1, Math.ceil(windowMs / 1000));

      if (!res.getHeader('Retry-After')) {
        res.setHeader('Retry-After', String(retryAfterSeconds));
      }

      res.status(429).json({
        error: {
          code: 'RATE_LIMIT_EXCEEDED',
          message: LOGIN_RATE_LIMIT_MESSAGE,
          statusCode: 429,
        },
      });
    },
  });
}
