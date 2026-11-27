import type { NextFunction, Request, Response } from 'express';
import loadConfig from '../../helpers/config';
import clearDemoGateCookie from '../helpers/clearDemoGateCookie';
import { DEMO_GATE_PATH } from '../constants';

function makeLogoutHandler() {
  const config = loadConfig();

  return function handleRequest(req: Request, res: Response, _next: NextFunction): void {
    clearDemoGateCookie({ req, res, demoGateConfig: config });
    res.redirect(303, DEMO_GATE_PATH);
  };
}

export default makeLogoutHandler;
