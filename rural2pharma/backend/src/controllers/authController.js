import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import DoctorAvailability from '../models/DoctorAvailability.js';

const generateToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

const formatUserResponse = (user) => ({
  _id: user._id,
  fullName: user.fullName,
  email: user.email,
  phone: user.phone,
  role: user.role,
  profileImage: user.profileImage,
  age: user.age,
  gender: user.gender,
  address: user.address,
  specialization: user.specialization,
  qualification: user.qualification,
  experience: user.experience,
  consultationFee: user.consultationFee,
  bio: user.bio,
  rating: user.rating,
});

export const registerPatient = async (req, res, next) => {
  try {
    const { fullName, email, phone, age, gender, password, confirmPassword } = req.body;

    if (!fullName || !email || !phone || !password) {
      return res.status(400).json({ message: 'Please fill in all required fields' });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({ message: 'Passwords do not match' });
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists' });
    }

    const patient = await User.create({
      fullName,
      email,
      phone,
      age: age ? Number(age) : undefined,
      gender: gender || '',
      password,
      role: 'Patient',
    });

    const token = generateToken(patient._id, patient.role);
    res.status(201).json({
      token,
      user: formatUserResponse(patient),
    });
  } catch (error) {
    next(error);
  }
};

export const registerDoctor = async (req, res, next) => {
  try {
    const { fullName, email, phone, password, confirmPassword } = req.body;

    if (!fullName || !email || !phone || !password) {
      return res.status(400).json({ message: 'Please fill in all required fields' });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({ message: 'Passwords do not match' });
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists' });
    }

    const doctor = await User.create({
      fullName,
      email,
      phone,
      password,
      role: 'Doctor',
    });

    await DoctorAvailability.create({
      doctor: doctor._id,
    });

    const token = generateToken(doctor._id, doctor.role);
    res.status(201).json({
      token,
      user: formatUserResponse(doctor),
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password, role } = req.body;

    if (!email || !password || !role) {
      return res.status(400).json({ message: 'Email, password, and account type are required' });
    }

    if (!['Patient', 'Doctor'].includes(role)) {
      return res.status(400).json({ message: 'Invalid account type' });
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user || user.role !== role) {
      return res.status(401).json({ message: 'Invalid email, password, or account type' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email, password, or account type' });
    }

    const token = generateToken(user._id, user.role);
    res.json({
      token,
      user: formatUserResponse(user),
    });
  } catch (error) {
    next(error);
  }
};

export const getMe = async (req, res) => {
  res.json({ user: formatUserResponse(req.user) });
};
