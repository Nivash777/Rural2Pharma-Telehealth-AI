import express from 'express';
import {
  submitSymptoms,
  getMySymptoms,
  aiAssistantPlaceholder,
} from '../controllers/symptomController.js';
import { protect, authorizeRoles } from '../middleware/auth.js';

const router = express.Router();

router.use(protect, authorizeRoles('Patient'));

router.post('/', submitSymptoms);
router.get('/', getMySymptoms);
router.post('/ai-chat', aiAssistantPlaceholder);

export default router;
