import express from 'express';
import {
  searchDoctors,
  getDoctorById,
  getDoctorProfile,
  updateDoctorProfile,
  getDoctorDashboardStats,
  getAuthorizedPatientRecords,
} from '../controllers/doctorController.js';
import { protect, authorizeRoles } from '../middleware/auth.js';

const router = express.Router();

// Public doctor discovery routes
router.get('/', searchDoctors);

// Protected doctor-only routes (must be before /:id)
router.get('/me/profile', protect, authorizeRoles('Doctor'), getDoctorProfile);
router.put('/me/profile', protect, authorizeRoles('Doctor'), updateDoctorProfile);
router.get('/me/dashboard', protect, authorizeRoles('Doctor'), getDoctorDashboardStats);
router.get(
  '/me/patients/:patientId/records',
  protect,
  authorizeRoles('Doctor'),
  getAuthorizedPatientRecords
);

router.get('/:id', getDoctorById);

export default router;
