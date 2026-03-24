import { Router } from 'express';
import authRoutes from './auth.routes.js';
import customerRoutes from './customer.routes.js';
import productRoutes from './product.routes.js';
import couponRoutes from './coupon.routes.js';
import orderRoutes from './order.routes.js';
import uploadRoutes from './upload.routes.js';
import shippingRoutes from './shipping.routes.js';

const router = Router();
router.use('/auth', authRoutes);
router.use('/customers', customerRoutes);
router.use('/products', productRoutes);
router.use('/coupons', couponRoutes);
router.use('/orders', orderRoutes);
router.use('/upload', uploadRoutes);
router.use('/shipping', shippingRoutes);

export default router;
