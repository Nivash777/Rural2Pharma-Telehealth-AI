import express from 'express';
import rateLimit from 'express-rate-limit';
import { chatWithAssistant } from '../controllers/aiController.js';
import { protect, authorizeRoles } from '../middleware/auth.js';

const router = express.Router();

const aiRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message: 'Too many messages sent. Please wait a minute before sending another message.',
  },
});

router.post('/chat', protect, authorizeRoles('Patient'), aiRateLimiter, chatWithAssistant);

export default router;
