import { Router } from 'express';
import { authController } from '../controllers/auth.controller.js';
import { authenticateToken } from '../middleware/auth.js';
import {
  createLoginRateLimiter,
  LoginRateLimitOptions,
} from '../middleware/rate-limit.js';

/**
 * Creates the authentication router with an isolated per-instance login rate limiter.
 */
export function createAuthRouter(rateLimitOptions?: LoginRateLimitOptions): Router {
  const router = Router();
  const loginRateLimiter = createLoginRateLimiter(rateLimitOptions);

  // Public login endpoint protected by per-IP brute-force rate limiter (S3-HARDEN)
  router.post('/login', loginRateLimiter, authController.login.bind(authController));

  // Protected authenticated endpoints
  router.post('/logout', authenticateToken, authController.logout.bind(authController));
  router.get('/me', authenticateToken, authController.getMe.bind(authController));

  return router;
}

export const authRouter = createAuthRouter();
