import User from '../models/User.js';
import DoctorAvailability from '../models/DoctorAvailability.js';
import Appointment from '../models/Appointment.js';
import SymptomSubmission from '../models/SymptomSubmission.js';
import MedicalImage from '../models/MedicalImage.js';
import Prescription from '../models/Prescription.js';

export const searchDoctors = async (req, res, next) => {
  try {
    const { search, specialization } = req.query;
    const query = { role: 'Doctor' };

    if (search) {
      query.fullName = { $regex: search, $options: 'i' };
    }
    if (specialization && specialization !== 'All') {
      query.specialization = { $regex: specialization, $options: 'i' };
    }

    const doctors = await User.find(query).select('-password').sort({ createdAt: -1 });
    const doctorIds = doctors.map((d) => d._id);
    const availabilities = await DoctorAvailability.find({ doctor: { $in: doctorIds } });

    const availabilityMap = {};
    availabilities.forEach((a) => {
      availabilityMap[a.doctor.toString()] = a;
    });

    const result = doctors.map((doc) => ({
      ...doc.toObject(),
      availability: availabilityMap[doc._id.toString()] || {
        availableDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        timeSlots: ['09:00 AM', '10:00 AM', '11:00 AM', '02:00 PM', '03:00 PM'],
      },
    }));

    res.json({ doctors: result });
  } catch (error) {
    next(error);
  }
};

export const getDoctorById = async (req, res, next) => {
  try {
    const doctor = await User.findOne({ _id: req.params.id, role: 'Doctor' }).select('-password');
    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found' });
    }
    const availability = await DoctorAvailability.findOne({ doctor: doctor._id });
    res.json({ doctor, availability });
  } catch (error) {
    next(error);
  }
};

export const getDoctorProfile = async (req, res, next) => {
  try {
    const availability = await DoctorAvailability.findOne({ doctor: req.user._id });
    res.json({ user: req.user, availability });
  } catch (error) {
    next(error);
  }
};

export const updateDoctorProfile = async (req, res, next) => {
  try {
    const {
      fullName,
      phone,
      profileImage,
      specialization,
      qualification,
      experience,
      consultationFee,
      bio,
      availableDays,
      timeSlots,
    } = req.body;

    const updatedDoctor = await User.findByIdAndUpdate(
      req.user._id,
      {
        ...(fullName && { fullName }),
        ...(phone && { phone }),
        ...(profileImage !== undefined && { profileImage }),
        ...(specialization !== undefined && { specialization }),
        ...(qualification !== undefined && { qualification }),
        ...(experience !== undefined && { experience: Number(experience) }),
        ...(consultationFee !== undefined && { consultationFee: Number(consultationFee) }),
        ...(bio !== undefined && { bio }),
      },
      { new: true, runValidators: true }
    ).select('-password');

    let availability = await DoctorAvailability.findOne({ doctor: req.user._id });
    if (!availability) {
      availability = await DoctorAvailability.create({
        doctor: req.user._id,
        ...(availableDays && { availableDays }),
        ...(timeSlots && { timeSlots }),
      });
    } else if (availableDays || timeSlots) {
      if (availableDays) availability.availableDays = availableDays;
      if (timeSlots) availability.timeSlots = timeSlots;
      await availability.save();
    }

    res.json({ user: updatedDoctor, availability });
  } catch (error) {
    next(error);
  }
};

export const getDoctorDashboardStats = async (req, res, next) => {
  try {
    const doctorId = req.user._id;
    const today = new Date().toISOString().split('T')[0];

    const [
      totalAppointments,
      pendingRequests,
      confirmedAppointments,
      completedConsultations,
      todaysSchedule,
      recentRequests,
    ] = await Promise.all([
      Appointment.countDocuments({ doctor: doctorId }),
      Appointment.countDocuments({ doctor: doctorId, status: 'Pending' }),
      Appointment.countDocuments({ doctor: doctorId, status: 'Confirmed' }),
      Appointment.countDocuments({ doctor: doctorId, status: 'Completed' }),
      Appointment.find({
        doctor: doctorId,
        appointmentDate: today,
        status: { $in: ['Confirmed', 'Pending'] },
      })
        .populate('patient', 'fullName age gender phone')
        .sort({ appointmentTime: 1 }),
      Appointment.find({ doctor: doctorId, status: 'Pending' })
        .populate('patient', 'fullName age gender phone')
        .sort({ createdAt: -1 })
        .limit(5),
    ]);

    res.json({
      stats: {
        totalAppointments,
        pendingRequests,
        confirmedAppointments,
        completedConsultations,
      },
      todaysSchedule,
      recentRequests,
    });
  } catch (error) {
    next(error);
  }
};

export const getAuthorizedPatientRecords = async (req, res, next) => {
  try {
    const doctorId = req.user._id;
    const { patientId } = req.params;

    // Verify this doctor has at least one appointment with this patient
    const hasRelationship = await Appointment.exists({
      doctor: doctorId,
      patient: patientId,
    });

    if (!hasRelationship) {
      return res.status(403).json({
        message: 'Access denied. You can only view records for patients with whom you have an appointment.',
      });
    }

    const [patient, appointments, symptoms, images, prescriptions] = await Promise.all([
      User.findOne({ _id: patientId, role: 'Patient' }).select('-password'),
      Appointment.find({ doctor: doctorId, patient: patientId }).sort({ appointmentDate: -1 }),
      SymptomSubmission.find({ patient: patientId }).sort({ createdAt: -1 }),
      MedicalImage.find({ patient: patientId }).sort({ createdAt: -1 }),
      Prescription.find({ patient: patientId })
        .populate('doctor', 'fullName specialization')
        .sort({ createdAt: -1 }),
    ]);

    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    res.json({
      patient,
      appointments,
      symptoms,
      images,
      prescriptions,
    });
  } catch (error) {
    next(error);
  }
};
