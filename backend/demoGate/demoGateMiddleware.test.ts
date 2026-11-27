import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import express, { type Express } from 'express';
import request from 'supertest';
import { errorHandler } from '../middleware/errorHandler';
import makeEncryptedCookieHeader from '../tests/helpers/makeEncryptedCookieHeader';
import { TEST_AUTH_COOKIE_SECRET } from '../tests/helpers/testAuthCookieSecret';
import demoGateMiddleware from './demoGateMiddleware';

const COOKIE_NAME = 'test-demo-gate';

function buildApp(): Express {
  const app = express();

  app.use(demoGateMiddleware());
  app.get('/protected', (_req, res) => res.status(200).json({ ok: true }));
  app.use(errorHandler);

  return app;
}

function validCookie(): string {
  return makeEncryptedCookieHeader({
    name: COOKIE_NAME,
    payload: { expiresAt: Date.now() + 60_000 },
  });
}

describe('demoGateMiddleware', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = {
      ...originalEnv,
      AUTH_ENABLED: 'false',
      DEMO_GATE_USER: 'demo-user',
      DEMO_GATE_PASS: 'demo-pass',
      AUTH_COOKIE_SECRET: TEST_AUTH_COOKIE_SECRET,
      DEMO_GATE_COOKIE_NAME: COOKIE_NAME,
      DEMO_GATE_COOKIE_MAX_AGE_SECONDS: '600',
    };
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  it('passes requests through when the gate is disabled', async () => {
    expect.assertions(1);
    delete process.env.DEMO_GATE_USER;

    const response = await request(buildApp()).get('/protected');

    expect(response.status).toBe(200);
  });

  it('redirects unauthenticated page requests to the gate with the original path', async () => {
    expect.assertions(1);

    const response = await request(buildApp()).get('/protected').set('Accept', 'text/html');

    expect(response.headers.location).toBe('/demo-gate?returnTo=%2Fprotected');
  });

  it('rejects unauthenticated API requests', async () => {
    expect.assertions(1);

    const response = await request(buildApp()).get('/protected').set('Accept', 'application/json');

    expect(response.status).toBe(401);
  });

  it('accepts an unexpired cookie and skips requests carrying a Bearer token', async () => {
    expect.assertions(2);
    const app = buildApp();

    const withCookie = await request(app).get('/protected').set('Cookie', validCookie());
    const withBearer = await request(app)
      .get('/protected')
      .set('Authorization', 'Bearer mobile-token');

    expect(withCookie.status).toBe(200);
    expect(withBearer.status).toBe(200);
  });

  it('rejects a tampered or expired cookie', async () => {
    expect.assertions(2);
    const app = buildApp();
    const expiredCookie = makeEncryptedCookieHeader({
      name: COOKIE_NAME,
      payload: { expiresAt: Date.now() - 1000 },
    });

    const expiredResponse = await request(app).get('/protected').set('Cookie', expiredCookie);
    const tamperedResponse = await request(app)
      .get('/protected')
      .set('Cookie', `${COOKIE_NAME}=v1.invalid.invalid.invalid`);

    expect(expiredResponse.status).toBe(401);
    expect(tamperedResponse.status).toBe(401);
  });

  it('rejects requests from an origin outside the allowlist', async () => {
    expect.assertions(1);
    process.env.CORS_ALLOWED_ORIGINS = 'https://allowed.example';

    const response = await request(buildApp())
      .get('/protected')
      .set('Cookie', validCookie())
      .set('Origin', 'https://evil.example');

    expect(response.status).toBe(403);
  });
});
