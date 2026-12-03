import { Router } from 'express';
import { testController } from '../controllers/testController';

const router = Router();

router.post('/inbound', testController.testInboundMessage);
router.post('/outbound', testController.testOutboundMessage);

export default router;
