import { Router } from 'express';
import { asyncHandler } from '../utils/async-handler.js';
import { loginAdmin } from '../controllers/auth.controller.js';

const router = Router();
router.post('/login', asyncHandler(loginAdmin));
export default router;
