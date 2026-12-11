import dotenv from 'dotenv';
import connectDB from '../config/db.js';
import User from '../models/User.js';

dotenv.config();

const seed = async () => {
  await connectDB();

  try {
    // Demo Patient (doctors must register through Doctor Signup)
    let patient = await User.findOne({ email: 'patient@rural2pharma.com' });
    if (!patient) {
      patient = await User.create({
        fullName: 'Aarav Patel',
        email: 'patient@rural2pharma.com',
        phone: '+91 98765 43210',
        age: 34,
        gender: 'Male',
        address: 'Greenfield Village, District Satara',
        password: 'Patient@123',
        role: 'Patient',
      });
      console.log('Seeded demo patient: patient@rural2pharma.com / Patient@123');
    }

    console.log('Database seeding completed.');
    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seed();
