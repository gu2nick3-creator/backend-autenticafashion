import { Router } from 'express';
import { asyncHandler } from '../utils/async-handler.js';
import { authRequired, adminOnly, optionalCustomer } from '../middleware/auth.js';
import { getProducts, getProduct, createProductAction, updateProductAction, deleteProductAction } from '../controllers/product.controller.js';

const router = Router();
router.get('/', optionalCustomer, asyncHandler(getProducts));
router.get('/:id', optionalCustomer, asyncHandler(getProduct));
router.post('/', authRequired, adminOnly, asyncHandler(createProductAction));
router.put('/:id', authRequired, adminOnly, asyncHandler(updateProductAction));
router.delete('/:id', authRequired, adminOnly, asyncHandler(deleteProductAction));
export default router;
