import type { Request, Response } from 'express';
import type { EnabledDemoGateConfig } from '../config/DemoGateConfig.schema';
import encryptCookiePayload from '../../routes/auth/helpers/encryptCookiePayload';
import DemoGateCookieSchema from '../schemas/DemoGateCookie.schema';

function writeDemoGateCookie({
  req,
  res,
  demoGateConfig,
}: {
  req: Request;
  res: Response;
  demoGateConfig: EnabledDemoGateConfig;
}): void {
  const payload = {
    expiresAt: Date.now() + demoGateConfig.cookieMaxAgeSeconds * 1000,
  };
  const validatedPayload = DemoGateCookieSchema.parse(payload);

  res.cookie(
    demoGateConfig.cookieName,
    encryptCookiePayload({
      payload: validatedPayload,
      secret: demoGateConfig.cookieSecret,
    }),
    {
      httpOnly: true,
      sameSite: 'lax',
      secure: Boolean(req.secure),
      path: '/',
      maxAge: demoGateConfig.cookieMaxAgeSeconds * 1000,
    }
  );
}

export default writeDemoGateCookie;
