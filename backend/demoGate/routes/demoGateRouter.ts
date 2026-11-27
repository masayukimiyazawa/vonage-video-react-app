import { Router } from 'express';
import makeLoginHandler from '../handlers/loginHandler';
import makeLogoutHandler from '../handlers/logoutHandler';
import { LOGIN_PATH, LOGOUT_PATH } from '../constants';

const demoGateRouter = Router();

demoGateRouter.post(LOGIN_PATH, makeLoginHandler());
demoGateRouter.post(LOGOUT_PATH, makeLogoutHandler());

export default demoGateRouter;
