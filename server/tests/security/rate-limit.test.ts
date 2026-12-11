import { describe, it, expect, afterAll } from 'vitest';
import request from 'supertest';
import { createApp } from '../../src/app.js';
import { prisma } from '../../src/config/db.js';
import { SEED_COLLECTOR_PASSWORD } from '../helpers/auth-helper.js';

const EXPECTED_429_BODY = {
  error: {
    code: 'RATE_LIMIT_EXCEEDED',
    message: 'Too many login attempts from this IP, please try again after 15 minutes',
    statusCode: 429,
  },
};

describe('Security: Login Rate Limiting & Multi-Hop Proxy Trust (S3-HARDEN, AC-47.1..47.3)', () => {
  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('TEST-47A (AC-47.1): enforces max 10 login attempts per IP within window and blocks 11th with 429 RATE_LIMIT_EXCEEDED and Retry-After header', async () => {
    const testApp = createApp({
      rateLimit: { max: 10, windowMs: 900_000 },
      trustProxyHops: 1,
    });
    const clientIp = '203.0.113.1';

    const res1 = await request(testApp)
      .post('/api/auth/login')
      .set('X-Forwarded-For', clientIp)
      .send({
        username: 'collector1',
        password: SEED_COLLECTOR_PASSWORD,
      });
    expect(res1.status).toBe(200);

    for (let attempt = 2; attempt <= 10; attempt += 1) {
      const res = await request(testApp)
        .post('/api/auth/login')
        .set('X-Forwarded-For', clientIp)
        .send({
          username: 'collector1',
          password: 'wrong_password_attempt',
        });
      expect(res.status).toBe(401);
    }

    const res11 = await request(testApp)
      .post('/api/auth/login')
      .set('X-Forwarded-For', clientIp)
      .send({
        username: 'collector1',
        password: SEED_COLLECTOR_PASSWORD,
      });

    expect(res11.status).toBe(429);
    expect(res11.body).toEqual(EXPECTED_429_BODY);
    expect(res11.headers['retry-after']).toBeDefined();
    expect(Number(res11.headers['retry-after'])).toBeGreaterThan(0);
  });

  it('TEST-47B (AC-47.1): resets login rate limit bucket deterministically after windowMs expires', async () => {
    const windowMs = 1500;
    const testApp = createApp({
      rateLimit: { max: 10, windowMs },
      trustProxyHops: 1,
    });
    const clientIp = '203.0.113.2';

    for (let attempt = 1; attempt <= 10; attempt += 1) {
      const res = await request(testApp)
        .post('/api/auth/login')
        .set('X-Forwarded-For', clientIp)
        .send({});
      expect(res.status).toBe(400);
    }

    const res11 = await request(testApp)
      .post('/api/auth/login')
      .set('X-Forwarded-For', clientIp)
      .send({});
    expect(res11.status).toBe(429);
    expect(res11.body).toEqual(EXPECTED_429_BODY);

    await new Promise((resolve) => setTimeout(resolve, windowMs + 200));

    const resAfterReset = await request(testApp)
      .post('/api/auth/login')
      .set('X-Forwarded-For', clientIp)
      .send({});
    expect(resAfterReset.status).not.toBe(429);
    expect(resAfterReset.status).toBe(400);
  });

  it('TEST-47C (AC-47.3): keeps /api/health, /api/v1/health, /api/ready, and /api/public/queue-board 100% exempt even when IP exceeds login limit', async () => {
    const testApp = createApp({
      rateLimit: { max: 10, windowMs: 900_000 },
      trustProxyHops: 1,
    });
    const clientIp = '203.0.113.3';

    for (let attempt = 1; attempt <= 10; attempt += 1) {
      const res = await request(testApp)
        .post('/api/auth/login')
        .set('X-Forwarded-For', clientIp)
        .send({});
      expect(res.status).toBe(400);
    }

    const res11 = await request(testApp)
      .post('/api/auth/login')
      .set('X-Forwarded-For', clientIp)
      .send({});
    expect(res11.status).toBe(429);

    const exemptEndpoints = [
      '/api/health',
      '/api/v1/health',
      '/api/ready',
      '/api/public/queue-board',
    ];

    for (const endpoint of exemptEndpoints) {
      for (let call = 1; call <= 20; call += 1) {
        const res = await request(testApp)
          .get(endpoint)
          .set('X-Forwarded-For', clientIp);
        expect(res.status).not.toBe(429);
        expect(res.status).toBe(200);
      }
    }
  });

  it('TEST-47D (AC-47.2): resolves real client IP via 1 trusted proxy hop to prevent X-Forwarded-For spoofing while isolating distinct clients', async () => {
    const testApp = createApp({
      rateLimit: { max: 10, windowMs: 900_000 },
      trustProxyHops: 1,
    });

    for (let attempt = 1; attempt <= 10; attempt += 1) {
      const res = await request(testApp)
        .post('/api/auth/login')
        .set('X-Forwarded-For', '198.51.100.1, 203.0.113.10')
        .send({});
      expect(res.status).toBe(400);
    }

    const spoofed11th = await request(testApp)
      .post('/api/auth/login')
      .set('X-Forwarded-For', '198.51.100.99, 203.0.113.10')
      .send({});
    expect(spoofed11th.status).toBe(429);
    expect(spoofed11th.body).toEqual(EXPECTED_429_BODY);
    expect(spoofed11th.headers['retry-after']).toBeDefined();
    expect(Number(spoofed11th.headers['retry-after'])).toBeGreaterThan(0);

    const clientBRes = await request(testApp)
      .post('/api/auth/login')
      .set('X-Forwarded-For', '198.51.100.1, 203.0.113.20')
      .send({});
    expect(clientBRes.status).not.toBe(429);
    expect(clientBRes.status).toBe(400);
  });
});
