import { Router } from 'express';
import { asyncHandler } from '../utils/async-handler.js';
import { estimateShippingAction } from '../controllers/shipping.controller.js';

const router = Router();
router.get('/estimate', asyncHandler(estimateShippingAction));
export default router;
