import type { NextFunction, Request, Response } from 'express';
import { assertResult } from '@common/execution';
import { isApplicationError } from '@common/errors/assertions';
import {
  makeBadRequestErrorHandler,
  makeInternalErrorHandler,
  makeNotFoundErrorHandler,
} from '@api-lib/errors';
import loadConfig from '../../helpers/config';
import isSafeReturnToPath from '../../routes/auth/helpers/isSafeReturnToPath';
import areCredentialsValid from '../helpers/areCredentialsValid';
import writeDemoGateCookie from '../helpers/writeDemoGateCookie';
import LoginRequestBodySchema from '../schemas/LoginRequestBody.schema';
import { DEFAULT_RETURN_TO, DEMO_GATE_PATH } from '../constants';

function makeLoginHandler() {
  const config = loadConfig();

  if (!config.enabled) {
    return function handleRequest(_req: Request, _res: Response, next: NextFunction): void {
      next(
        makeNotFoundErrorHandler('Demo gate is not enabled on this deployment')(
          new Error('DEMO_GATE_USER and DEMO_GATE_PASS are not both set')
        )
      );
    };
  }

  return function handleRequest(req: Request, res: Response, next: NextFunction): void {
    try {
      const body = assertResult(
        () => LoginRequestBodySchema.parse(req.body),
        makeBadRequestErrorHandler('Invalid demo gate login payload')
      );

      const returnTo =
        body.returnTo && isSafeReturnToPath(body.returnTo) ? body.returnTo : DEFAULT_RETURN_TO;

      const areValid = areCredentialsValid({
        userName: body.userName,
        password: body.password,
        demoGateConfig: config,
      });

      if (!areValid) {
        res.redirect(
          303,
          `${DEMO_GATE_PATH}?returnTo=${encodeURIComponent(returnTo)}&error=invalid`
        );
        return;
      }

      writeDemoGateCookie({ req, res, demoGateConfig: config });
      res.redirect(303, returnTo);
    } catch (error) {
      if (isApplicationError(error)) {
        next(error);
        return;
      }

      next(makeInternalErrorHandler('Unexpected error while signing in to the demo gate')(error));
    }
  };
}

export default makeLoginHandler;
