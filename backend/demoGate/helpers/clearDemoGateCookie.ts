import type { Request, Response } from 'express';
import type { DemoGateConfig } from '../config/DemoGateConfig.schema';
import { DEFAULT_DEMO_GATE_COOKIE_NAME } from '../constants';

function clearDemoGateCookie({
  req,
  res,
  demoGateConfig,
}: {
  req: Request;
  res: Response;
  demoGateConfig: DemoGateConfig;
}): void {
  const cookieName = demoGateConfig.enabled
    ? demoGateConfig.cookieName
    : DEFAULT_DEMO_GATE_COOKIE_NAME;

  res.clearCookie(cookieName, {
    httpOnly: true,
    sameSite: 'lax',
    secure: Boolean(req.secure),
    path: '/',
  });
}

export default clearDemoGateCookie;
