import express from 'express';
import {
  getPatientProfile,
  updatePatientProfile,
  getPatientDashboardStats,
} from '../controllers/patientController.js';
import { protect, authorizeRoles } from '../middleware/auth.js';

const router = express.Router();

router.use(protect, authorizeRoles('Patient'));

router.get('/profile', getPatientProfile);
router.put('/profile', updatePatientProfile);
router.get('/dashboard', getPatientDashboardStats);

export default router;
