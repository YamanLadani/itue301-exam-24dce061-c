require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const connectDB = require('../config/db');
const User = require('../models/User');
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');

async function seedDatabase() {
  try {
    await connectDB();

    // Clear existing collections so the seed script is repeatable
    await Appointment.deleteMany({});
    await Doctor.deleteMany({});
    await User.deleteMany({});

    // Ensure indexes (including partial unique slot index) are built in MongoDB
    await User.syncIndexes();
    await Doctor.syncIndexes();
    await Appointment.syncIndexes();

    // Insert 4 doctors with varied specializations and fees (at least one unavailable)
    const doctors = await Doctor.insertMany([
      {
        name: 'Dr. Asha Mehta',
        specialization: 'General Physician',
        consultationFee: 300,
        isAvailable: true,
      },
      {
        name: 'Dr. Vikram Patel',
        specialization: 'Cardiologist',
        consultationFee: 500,
        isAvailable: true,
      },
      {
        name: 'Dr. Neha Sharma',
        specialization: 'Dermatologist',
        consultationFee: 800,
        isAvailable: true,
      },
      {
        name: 'Dr. Arjun Nair',
        specialization: 'Neurologist',
        consultationFee: 1200,
        isAvailable: false,
      },
    ]);

    // Hash demo passwords explicitly (10 rounds) and set roles directly
    const doctorPassword = await bcrypt.hash('Doctor@123', 10);
    const adminPassword = await bcrypt.hash('Admin@123', 10);
    const patientPassword = await bcrypt.hash('Patient@123', 10);

    await User.insertMany([
      {
        name: 'Dr. Vikram Patel',
        email: 'doctor@medislot.com',
        password: doctorPassword,
        phone: '9876543210',
        role: 'doctor',
      },
      {
        name: 'Clinic Admin',
        email: 'admin@medislot.com',
        password: adminPassword,
        phone: '9876543211',
        role: 'admin',
      },
      {
        name: 'Riya Verma',
        email: 'patient@medislot.com',
        password: patientPassword,
        phone: '9876543212',
        role: 'patient',
      },
    ]);

    console.log('\n[SEED] Seed completed successfully!');
    console.log(`[SEED] Inserted ${doctors.length} doctors (1 unavailable).`);
    console.log('[SEED] Demo Credentials:');
    console.log('  Doctor : doctor@medislot.com  / Doctor@123  (role: doctor)');
    console.log('  Admin  : admin@medislot.com   / Admin@123   (role: admin)');
    console.log('  Patient: patient@medislot.com / Patient@123 (role: patient)\n');

    await mongoose.connection.close();
    process.exit(0);
  } catch (err) {
    console.error('[SEED] Failed:', err);
    await mongoose.connection.close();
    process.exit(1);
  }
}

seedDatabase();
