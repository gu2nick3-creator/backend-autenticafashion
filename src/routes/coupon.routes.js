import { Router } from 'express';
import { asyncHandler } from '../utils/async-handler.js';
import { authRequired, adminOnly } from '../middleware/auth.js';
import { getCoupons, createCouponAction, deleteCouponAction, validateCouponAction } from '../controllers/coupon.controller.js';

const router = Router();
router.get('/', authRequired, adminOnly, asyncHandler(getCoupons));
router.post('/', authRequired, adminOnly, asyncHandler(createCouponAction));
router.delete('/:id', authRequired, adminOnly, asyncHandler(deleteCouponAction));
router.get('/validate', asyncHandler(validateCouponAction));
export default router;
