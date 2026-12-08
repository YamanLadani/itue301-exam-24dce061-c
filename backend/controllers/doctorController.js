const mongoose = require('mongoose');
const Doctor = require('../models/Doctor');
const cache = require('../utils/cache');
const asyncHandler = require('../utils/asyncHandler');

const DOCTORS_CACHE_KEY = 'doctors:all';

// GET /api/v1/doctors
const getDoctors = asyncHandler(async (req, res) => {
  const cachedDoctors = cache.get(DOCTORS_CACHE_KEY);
  if (cachedDoctors) {
    res.set('X-Cache', 'HIT');
    return res.status(200).json({
      success: true,
      data: cachedDoctors,
    });
  }

  const doctors = await Doctor.find().sort({ name: 1 }).lean();
  cache.set(DOCTORS_CACHE_KEY, doctors);
  res.set('X-Cache', 'MISS');

  return res.status(200).json({
    success: true,
    data: doctors,
  });
});

// PATCH /api/v1/doctors/:id
const toggleDoctorAvailability = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid doctor id',
    });
  }

  const doctor = await Doctor.findById(id);
  if (!doctor) {
    return res.status(404).json({
      success: false,
      message: 'Doctor not found',
    });
  }

  doctor.isAvailable = !doctor.isAvailable;
  await doctor.save();

  // Invalidate cached doctor list so the next GET reflects updated availability
  cache.del(DOCTORS_CACHE_KEY);

  return res.status(200).json({
    success: true,
    message: 'Doctor availability updated',
    data: doctor,
  });
});

module.exports = { getDoctors, toggleDoctorAvailability };
