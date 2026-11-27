import type { Request } from 'express';
import { getCookieValue } from '@node/helpers';
import type { EnabledDemoGateConfig } from '../config/DemoGateConfig.schema';
import decryptCookiePayload from '../../routes/auth/helpers/decryptCookiePayload';
import DemoGateCookieSchema from '../schemas/DemoGateCookie.schema';

function readDemoGateCookie({
  req,
  demoGateConfig,
}: {
  req: Request;
  demoGateConfig: EnabledDemoGateConfig;
}): boolean {
  const value = getCookieValue({
    cookieHeader: req.headers.cookie,
    name: demoGateConfig.cookieName,
  });
  const session = decryptCookiePayload({
    value,
    secret: demoGateConfig.cookieSecret,
    schema: DemoGateCookieSchema,
  });

  return session !== undefined && session.expiresAt > Date.now();
}

export default readDemoGateCookie;
