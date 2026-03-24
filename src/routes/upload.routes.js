import { Router } from 'express';
import { asyncHandler } from '../utils/async-handler.js';
import { authRequired, adminOnly } from '../middleware/auth.js';
import { uploadImageAction } from '../controllers/upload.controller.js';

const router = Router();
router.post('/image', authRequired, adminOnly, asyncHandler(uploadImageAction));
export default router;
