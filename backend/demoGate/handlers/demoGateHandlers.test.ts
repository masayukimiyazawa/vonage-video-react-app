import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import express, { type Express } from 'express';
import request from 'supertest';
import { errorHandler } from '../../middleware/errorHandler';
import readEncryptedSetCookie from '../../tests/helpers/readEncryptedSetCookie';
import readSetCookie from '../../tests/helpers/readSetCookie';
import { TEST_AUTH_COOKIE_SECRET } from '../../tests/helpers/testAuthCookieSecret';
import DemoGateCookieSchema from '../schemas/DemoGateCookie.schema';
import makeLoginHandler from './loginHandler';
import makeLogoutHandler from './logoutHandler';

const COOKIE_NAME = 'test-demo-gate';

function buildApp(): Express {
  const app = express();

  app.use(express.urlencoded({ extended: true }));
  app.post('/demo-gate/login', makeLoginHandler());
  app.post('/demo-gate/logout', makeLogoutHandler());
  app.use(errorHandler);

  return app;
}

describe('demo gate handlers', () => {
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

  it('sets an encrypted, short-lived cookie and redirects to the requested page', async () => {
    expect.assertions(4);

    const response = await request(buildApp())
      .post('/demo-gate/login')
      .type('form')
      .send({ userName: 'demo-user', password: 'demo-pass', returnTo: '/waiting-room/abc' });

    const payload = readEncryptedSetCookie({
      headers: response.headers,
      name: COOKIE_NAME,
      schema: DemoGateCookieSchema,
    });
    const setCookie = readSetCookie({ headers: response.headers, name: COOKIE_NAME });

    expect(response.status).toBe(303);
    expect(response.headers.location).toBe('/waiting-room/abc');
    expect(payload?.expiresAt).toBeGreaterThan(Date.now());
    expect(setCookie).toContain('HttpOnly');
  });

  it('sends invalid credentials back to the gate with an error', async () => {
    expect.assertions(1);

    const response = await request(buildApp())
      .post('/demo-gate/login')
      .type('form')
      .send({ userName: 'demo-user', password: 'wrong', returnTo: '/waiting-room/abc' });

    expect(response.headers.location).toBe(
      '/demo-gate?returnTo=%2Fwaiting-room%2Fabc&error=invalid'
    );
  });

  it('ignores an off-origin returnTo', async () => {
    expect.assertions(1);

    const response = await request(buildApp())
      .post('/demo-gate/login')
      .type('form')
      .send({ userName: 'demo-user', password: 'demo-pass', returnTo: '//evil.example' });

    expect(response.headers.location).toBe('/');
  });

  it('clears the cookie on logout', async () => {
    expect.assertions(2);

    const response = await request(buildApp()).post('/demo-gate/logout');
    const setCookie = readSetCookie({ headers: response.headers, name: COOKIE_NAME });

    expect(response.headers.location).toBe('/demo-gate');
    expect(setCookie).toMatch(/^test-demo-gate=;/);
  });

  it('returns 404 when the gate is disabled', async () => {
    expect.assertions(1);
    delete process.env.DEMO_GATE_USER;

    const response = await request(buildApp())
      .post('/demo-gate/login')
      .type('form')
      .send({ userName: 'demo-user', password: 'demo-pass' });

    expect(response.status).toBe(404);
  });
});
