import { Router } from 'express';
import healthRoute from './health';
import sessionRouter from './session';
import feedbackRouter from './feedback';
import wellKnownRouter from './wellKnown';
import loggerRouter from './logger';
import authRouter from './auth';
import demoGateRouter from '../demoGate/routes/demoGateRouter';
import { DEMO_GATE_PATH } from '../demoGate/constants';

const router = Router();

router.use('/_', healthRoute);
router.use('/session', sessionRouter);
router.use('/feedback', feedbackRouter);
router.use('/.well-known', wellKnownRouter);
router.use('/client-logs', loggerRouter);
router.use(authRouter);
router.use(DEMO_GATE_PATH, demoGateRouter);

export default router;
