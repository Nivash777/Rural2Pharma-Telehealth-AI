import crypto from 'crypto';
import Appointment from '../models/Appointment.js';
import User from '../models/User.js';

export const createAppointment = async (req, res, next) => {
  try {
    const { doctorId, appointmentDate, appointmentTime, consultationMode, symptoms, notes } = req.body;

    if (!doctorId || !appointmentDate || !appointmentTime) {
      return res.status(400).json({ message: 'Doctor, date, and time slot are required' });
    }

    const today = new Date().toISOString().split('T')[0];
    if (appointmentDate < today) {
      return res.status(400).json({ message: 'Cannot book an appointment in the past' });
    }

    const doctor = await User.findOne({ _id: doctorId, role: 'Doctor' });
    if (!doctor) {
      return res.status(404).json({ message: 'Selected doctor not found' });
    }

    // Prevent double booking for the same doctor, date, and time (excluding Cancelled)
    const existingSlot = await Appointment.findOne({
      doctor: doctorId,
      appointmentDate,
      appointmentTime,
      status: { $in: ['Pending', 'Confirmed'] },
    });

    if (existingSlot) {
      return res.status(409).json({
        message: 'This time slot is already booked. Please select another available slot.',
      });
    }

    // Prevent duplicate booking by the same patient for the same doctor, date, and time
    const duplicatePatient = await Appointment.findOne({
      patient: req.user._id,
      doctor: doctorId,
      appointmentDate,
      appointmentTime,
      status: { $in: ['Pending', 'Confirmed'] },
    });

    if (duplicatePatient) {
      return res.status(409).json({ message: 'You have already booked this appointment slot' });
    }

    const roomId = `r2p-${crypto.randomBytes(6).toString('hex')}`;

    const appointment = await Appointment.create({
      patient: req.user._id,
      doctor: doctorId,
      appointmentDate,
      appointmentTime,
      consultationMode: consultationMode || 'Video',
      symptoms: symptoms || '',
      notes: notes || '',
      roomId,
    });

    const populated = await Appointment.findById(appointment._id)
      .populate('doctor', 'fullName specialization qualification consultationFee profileImage')
      .populate('patient', 'fullName age gender phone');

    res.status(201).json({ appointment: populated });
  } catch (error) {
    next(error);
  }
};

export const getMyAppointments = async (req, res, next) => {
  try {
    const { status } = req.query;
    const filter =
      req.user.role === 'Patient'
        ? { patient: req.user._id }
        : { doctor: req.user._id };

    if (status && status !== 'All') {
      filter.status = status;
    }

    const appointments = await Appointment.find(filter)
      .populate('doctor', 'fullName specialization qualification consultationFee profileImage')
      .populate('patient', 'fullName age gender phone email')
      .sort({ appointmentDate: -1, createdAt: -1 });

    res.json({ appointments });
  } catch (error) {
    next(error);
  }
};

export const getAppointmentById = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate('doctor', 'fullName specialization qualification consultationFee profileImage')
      .populate('patient', 'fullName age gender phone email');

    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    const isOwner =
      appointment.patient._id.toString() === req.user._id.toString() ||
      appointment.doctor._id.toString() === req.user._id.toString();

    if (!isOwner) {
      return res.status(403).json({ message: 'Access denied to this appointment' });
    }

    res.json({ appointment });
  } catch (error) {
    next(error);
  }
};

export const updateAppointmentStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    if (req.user.role === 'Patient') {
      if (appointment.patient.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: 'Access denied' });
      }
      if (status !== 'Cancelled') {
        return res.status(400).json({ message: 'Patients can only cancel appointments' });
      }
      if (!['Pending', 'Confirmed'].includes(appointment.status)) {
        return res.status(400).json({ message: 'Only pending or confirmed appointments can be cancelled' });
      }
    } else if (req.user.role === 'Doctor') {
      if (appointment.doctor.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: 'Access denied' });
      }
      if (!['Confirmed', 'Cancelled', 'Completed'].includes(status)) {
        return res.status(400).json({ message: 'Invalid status transition' });
      }
    }

    appointment.status = status;
    await appointment.save();

    const populated = await Appointment.findById(appointment._id)
      .populate('doctor', 'fullName specialization qualification consultationFee')
      .populate('patient', 'fullName age gender phone email');

    res.json({ appointment: populated });
  } catch (error) {
    next(error);
  }
};

export const getBookedSlots = async (req, res, next) => {
  try {
    const { doctorId, date } = req.query;
    if (!doctorId || !date) {
      return res.status(400).json({ message: 'doctorId and date are required' });
    }

    const booked = await Appointment.find({
      doctor: doctorId,
      appointmentDate: date,
      status: { $in: ['Pending', 'Confirmed'] },
    }).select('appointmentTime');

    res.json({ bookedSlots: booked.map((b) => b.appointmentTime) });
  } catch (error) {
    next(error);
  }
};
