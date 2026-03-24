import { Router } from 'express';
import { asyncHandler } from '../utils/async-handler.js';
import { authRequired, adminOnly, customerOnly } from '../middleware/auth.js';
import {
  registerCustomer,
  loginCustomer,
  getCurrentCustomer,
  getCustomers,
  createCustomerAddress,
  getCustomerOrders,
} from '../controllers/customer.controller.js';

const router = Router();
router.post('/register', asyncHandler(registerCustomer));
router.post('/login', asyncHandler(loginCustomer));
router.get('/me', authRequired, customerOnly, asyncHandler(getCurrentCustomer));
router.get('/', authRequired, adminOnly, asyncHandler(getCustomers));
router.post('/addresses', authRequired, customerOnly, asyncHandler(createCustomerAddress));
router.get('/orders', authRequired, customerOnly, asyncHandler(getCustomerOrders));
export default router;
