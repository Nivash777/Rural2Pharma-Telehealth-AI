import User from '../models/User.js';
import Appointment from '../models/Appointment.js';
import Prescription from '../models/Prescription.js';

export const getPatientProfile = async (req, res) => {
  res.json({ user: req.user });
};

export const updatePatientProfile = async (req, res, next) => {
  try {
    const { fullName, phone, age, gender, address } = req.body;
    const updated = await User.findByIdAndUpdate(
      req.user._id,
      {
        ...(fullName && { fullName }),
        ...(phone && { phone }),
        ...(age !== undefined && { age: Number(age) }),
        ...(gender !== undefined && { gender }),
        ...(address !== undefined && { address }),
      },
      { new: true, runValidators: true }
    ).select('-password');

    res.json({ user: updated });
  } catch (error) {
    next(error);
  }
};

export const getPatientDashboardStats = async (req, res, next) => {
  try {
    const patientId = req.user._id;
    const today = new Date().toISOString().split('T')[0];

    const [totalAppointments, upcomingAppointmentsList, completedConsultations, recentPrescriptions] =
      await Promise.all([
        Appointment.countDocuments({ patient: patientId }),
        Appointment.find({
          patient: patientId,
          status: { $in: ['Pending', 'Confirmed'] },
          appointmentDate: { $gte: today },
        })
          .populate('doctor', 'fullName specialization qualification profileImage')
          .sort({ appointmentDate: 1, appointmentTime: 1 })
          .limit(5),
        Appointment.countDocuments({ patient: patientId, status: 'Completed' }),
        Prescription.find({ patient: patientId })
          .populate('doctor', 'fullName specialization')
          .sort({ createdAt: -1 })
          .limit(5),
      ]);

    res.json({
      stats: {
        totalAppointments,
        upcomingAppointments: upcomingAppointmentsList.length,
        completedConsultations,
        totalPrescriptions: recentPrescriptions.length,
      },
      upcomingAppointments: upcomingAppointmentsList,
      recentPrescriptions,
    });
  } catch (error) {
    next(error);
  }
};
