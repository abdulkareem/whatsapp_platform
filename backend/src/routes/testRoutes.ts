import { Router, Request, Response, NextFunction } from 'express';
import { testController } from '../controllers/testController';

const router = Router();

// Explicitly skip auth for test endpoints - they should be accessible without credentials
// This middleware ensures no auth checking happens for these routes
const noAuthMiddleware = (_req: Request, _res: Response, next: NextFunction) => {
  next();
};

router.post('/inbound', noAuthMiddleware, testController.testInboundMessage);
router.post('/outbound', noAuthMiddleware, testController.testOutboundMessage);

export default router;
