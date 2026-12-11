import express from 'express';
import {
  createPrescription,
  getMyPrescriptions,
  getPrescriptionById,
} from '../controllers/prescriptionController.js';
import { protect, authorizeRoles } from '../middleware/auth.js';

const router = express.Router();

router.post('/', protect, authorizeRoles('Doctor'), createPrescription);
router.get('/', protect, getMyPrescriptions);
router.get('/:id', protect, getPrescriptionById);

export default router;
