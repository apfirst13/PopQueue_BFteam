import { describe, it, expect } from 'vitest';
import { loadConfig } from '../../src/config/env.js';

describe('Environment Configuration: Rate Limiting & Proxy Trust (S3-HARDEN, TEST-ENV)', () => {
  const validBaseEnv = {
    DATABASE_URL: 'postgresql://popqueue:popqueue_dev_password@localhost:5432/popqueue_test',
    JWT_SECRET: 'a-very-long-secret-key-that-has-at-least-32-chars!',
  };

  it('TEST-ENV: defaults RATE_LIMIT_WINDOW_MS to 900000, RATE_LIMIT_MAX to 10, and TRUST_PROXY_HOPS to 1', () => {
    const cfg = loadConfig(validBaseEnv);

    expect(cfg.RATE_LIMIT_WINDOW_MS).toBe(900000);
    expect(cfg.RATE_LIMIT_MAX).toBe(10);
    expect(cfg.TRUST_PROXY_HOPS).toBe(1);
  });

  it('TEST-ENV: coerces custom string values for RATE_LIMIT_WINDOW_MS, RATE_LIMIT_MAX, and TRUST_PROXY_HOPS', () => {
    const cfg = loadConfig({
      ...validBaseEnv,
      RATE_LIMIT_WINDOW_MS: '60000',
      RATE_LIMIT_MAX: '25',
      TRUST_PROXY_HOPS: '2',
    });

    expect(cfg.RATE_LIMIT_WINDOW_MS).toBe(60000);
    expect(cfg.RATE_LIMIT_MAX).toBe(25);
    expect(cfg.TRUST_PROXY_HOPS).toBe(2);
  });
});
