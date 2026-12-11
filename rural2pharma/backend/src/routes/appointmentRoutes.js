import express from 'express';
import {
  createAppointment,
  getMyAppointments,
  getAppointmentById,
  updateAppointmentStatus,
  getBookedSlots,
} from '../controllers/appointmentController.js';
import { protect, authorizeRoles } from '../middleware/auth.js';

const router = express.Router();

router.get('/booked-slots', protect, getBookedSlots);
router.post('/', protect, authorizeRoles('Patient'), createAppointment);
router.get('/', protect, getMyAppointments);
router.get('/:id', protect, getAppointmentById);
router.patch('/:id/status', protect, updateAppointmentStatus);

export default router;
