import { Router } from 'express';
import { asyncHandler } from '../utils/async-handler.js';
import { authRequired, adminOnly } from '../middleware/auth.js';
import { getOrders, createOrderAction, updateOrderStatusAction, updateOrderTrackingAction } from '../controllers/order.controller.js';

const router = Router();
router.get('/', authRequired, asyncHandler(getOrders));
router.post('/', asyncHandler(createOrderAction));
router.patch('/:id/status', authRequired, adminOnly, asyncHandler(updateOrderStatusAction));
router.patch('/:id/tracking', authRequired, adminOnly, asyncHandler(updateOrderTrackingAction));
export default router;
