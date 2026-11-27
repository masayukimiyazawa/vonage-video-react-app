import type { NextFunction, Request, Response } from 'express';
import { tryCatch } from '@common/execution';
import { makeUnauthorizedErrorHandler } from '@api-lib/errors';
import loadConfig from '../helpers/config';
import resolveResponseFormat from '../helpers/resolveResponseFormat';
import assertAllowedOrigin from '../middleware/authMiddleware/helpers/assertAllowedOrigin';
import readBearerToken from '../middleware/authMiddleware/helpers/readBearerToken';
import readCallbackPath from '../routes/auth/helpers/readCallbackPath';
import { SIGN_IN_PATH, SIGN_OUT_PATH } from '../routes/auth/constants';
import readDemoGateCookie from './helpers/readDemoGateCookie';
import {
  DEFAULT_AUTH_HEADER_NAME,
  DEFAULT_AUTH_SCHEME,
  DEMO_GATE_LOGIN_PATH,
  DEMO_GATE_LOGOUT_PATH,
  DEMO_GATE_PATH,
} from './constants';

function demoGateMiddleware() {
  const config = loadConfig();

  if (!config.enabled) {
    return function handleRequest(_req: Request, _res: Response, next: NextFunction): void {
      next();
    };
  }

  const excludedPaths = new Set([
    '/_/health',
    '/v2/hooks/session',
    '/v2/hooks/captions',
    '/v2/hooks/archive',
    '/.well-known/apple-app-site-association',
    '/.well-known/assetlinks.json',
    SIGN_IN_PATH,
    SIGN_OUT_PATH,
    DEMO_GATE_PATH,
    DEMO_GATE_LOGIN_PATH,
    DEMO_GATE_LOGOUT_PATH,
    ...(config.authEnabled
      ? [readCallbackPath({ oidcWebRedirectUri: config.oidcWebRedirectUri })]
      : []),
  ]);

  return function handleRequest(req: Request, res: Response, next: NextFunction): void {
    if (isExcludedPath({ req, excludedPaths })) return next();

    const bearerToken = readBearerToken({
      req,
      authHeaderName: DEFAULT_AUTH_HEADER_NAME,
      authScheme: DEFAULT_AUTH_SCHEME,
    });

    if (bearerToken) return next();

    const { didFail: isOriginRejected, error: originError } = tryCatch(() =>
      assertAllowedOrigin({ req, allowedOrigins: config.corsAllowedOrigins })
    );

    if (isOriginRejected) {
      next(originError);
      return;
    }

    if (readDemoGateCookie({ req, demoGateConfig: config })) return next();

    if (req.method === 'GET' && resolveResponseFormat(req) === 'html') {
      res.redirect(`${DEMO_GATE_PATH}?returnTo=${encodeURIComponent(req.originalUrl)}`);
      return;
    }

    next(makeUnauthorizedErrorHandler('Demo gate sign-in is required')(null));
  };
}

function isExcludedPath({
  req,
  excludedPaths,
}: {
  req: Request;
  excludedPaths: ReadonlySet<string>;
}): boolean {
  return (
    excludedPaths.has(req.path) ||
    ['assets', 'images', 'background'].some((folder) => req.path.startsWith(`/${folder}/`))
  );
}

export default demoGateMiddleware;
