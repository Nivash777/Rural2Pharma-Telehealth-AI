import Prescription from '../models/Prescription.js';
import Appointment from '../models/Appointment.js';

export const createPrescription = async (req, res, next) => {
  try {
    const { appointmentId, diagnosis, medicines, advice, followUpDate } = req.body;

    if (!appointmentId || !diagnosis || !Array.isArray(medicines) || medicines.length === 0) {
      return res.status(400).json({
        message: 'Appointment, diagnosis, and at least one medicine are required',
      });
    }

    const appointment = await Appointment.findById(appointmentId);
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    if (appointment.doctor.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only prescribe for your own appointments' });
    }

    const prescription = await Prescription.create({
      patient: appointment.patient,
      doctor: req.user._id,
      appointment: appointment._id,
      diagnosis,
      medicines,
      advice: advice || '',
      followUpDate: followUpDate || '',
    });

    const populated = await Prescription.findById(prescription._id)
      .populate('patient', 'fullName age gender phone email')
      .populate('doctor', 'fullName specialization qualification')
      .populate('appointment', 'appointmentDate appointmentTime');

    res.status(201).json({ prescription: populated });
  } catch (error) {
    next(error);
  }
};

export const getMyPrescriptions = async (req, res, next) => {
  try {
    const filter =
      req.user.role === 'Patient'
        ? { patient: req.user._id }
        : { doctor: req.user._id };

    const prescriptions = await Prescription.find(filter)
      .populate('patient', 'fullName age gender phone email')
      .populate('doctor', 'fullName specialization qualification')
      .populate('appointment', 'appointmentDate appointmentTime')
      .sort({ createdAt: -1 });

    res.json({ prescriptions });
  } catch (error) {
    next(error);
  }
};

export const getPrescriptionById = async (req, res, next) => {
  try {
    const prescription = await Prescription.findById(req.params.id)
      .populate('patient', 'fullName age gender phone email')
      .populate('doctor', 'fullName specialization qualification')
      .populate('appointment', 'appointmentDate appointmentTime');

    if (!prescription) {
      return res.status(404).json({ message: 'Prescription not found' });
    }

    const isAuthorized =
      prescription.patient._id.toString() === req.user._id.toString() ||
      prescription.doctor._id.toString() === req.user._id.toString();

    if (!isAuthorized) {
      return res.status(403).json({ message: 'Access denied to this prescription' });
    }

    res.json({ prescription });
  } catch (error) {
    next(error);
  }
};
