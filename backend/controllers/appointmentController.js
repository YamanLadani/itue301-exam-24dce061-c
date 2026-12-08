const mongoose = require('mongoose');
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const appointmentEvents = require('../events/appointmentEvents');
const asyncHandler = require('../utils/asyncHandler');
const { calculateFee } = require('../utils/fee');
const { NEXT_APPOINTMENT_STATUS } = require('../utils/constants');

// POST /api/v1/appointments
const bookAppointment = asyncHandler(async (req, res) => {
  const { doctorId, date: dateStr, timeSlot, visitType } = req.body;

  // Normalize date to UTC midnight so same-day bookings compare identically
  const normalizedDate = new Date(`${dateStr}T00:00:00.000Z`);

  // Check doctor exists and is available
  const doctor = await Doctor.findById(doctorId);
  if (!doctor || !doctor.isAvailable) {
    return res.status(400).json({
      success: false,
      message: 'Selected doctor is not available',
    });
  }

  // Prevent double booking for non-cancelled appointments on the same slot
  const existingAppointment = await Appointment.findOne({
    doctorId,
    date: normalizedDate,
    timeSlot,
    status: { $ne: 'cancelled' },
  });

  if (existingAppointment) {
    return res.status(409).json({
      success: false,
      message: 'This slot is already booked for the selected doctor',
    });
  }

  // Always compute fee on the server; ignore any fee sent by the client
  const fee = calculateFee(doctor.consultationFee, visitType);
  const randomDigits = Math.floor(100 + Math.random() * 900);
  const appointmentNo = `MS${Date.now()}${randomDigits}`;

  const appointment = await Appointment.create({
    appointmentNo,
    patientId: req.user.id,
    doctorId,
    date: normalizedDate,
    timeSlot,
    visitType,
    fee,
    status: 'booked',
  });

  // Fire-and-forget async reminder event; HTTP response does NOT wait for it
  appointmentEvents.emit('appointment-booked', {
    appointmentNo: appointment.appointmentNo,
    doctorName: doctor.name,
    date: dateStr,
    timeSlot: appointment.timeSlot,
  });

  return res.status(201).json({
    success: true,
    message: 'Appointment booked successfully',
    data: appointment,
  });
});

// GET /api/v1/appointments/my
const getMyAppointments = asyncHandler(async (req, res) => {
  const appointments = await Appointment.find({ patientId: req.user.id })
    .sort({ date: -1 })
    .populate('doctorId', 'name specialization');

  return res.status(200).json({
    success: true,
    data: appointments,
  });
});

// PATCH /api/v1/appointments/:id/cancel
const cancelAppointment = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid appointment id',
    });
  }

  const appointment = await Appointment.findById(id);
  if (!appointment) {
    return res.status(404).json({
      success: false,
      message: 'Appointment not found',
    });
  }

  if (appointment.patientId.toString() !== req.user.id) {
    return res.status(403).json({
      success: false,
      message: 'You are not allowed to cancel this appointment',
    });
  }

  if (appointment.status !== 'booked') {
    return res.status(400).json({
      success: false,
      message: 'Only booked appointments can be cancelled',
    });
  }

  appointment.status = 'cancelled';
  await appointment.save();
  await appointment.populate('doctorId', 'name specialization');

  return res.status(200).json({
    success: true,
    message: 'Appointment cancelled successfully',
    data: appointment,
  });
});

// PATCH /api/v1/appointments/:id/status
const updateAppointmentStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid appointment id',
    });
  }

  const appointment = await Appointment.findById(id);
  if (!appointment) {
    return res.status(404).json({
      success: false,
      message: 'Appointment not found',
    });
  }

  const expectedNextStatus = NEXT_APPOINTMENT_STATUS[appointment.status];
  if (!expectedNextStatus) {
    return res.status(400).json({
      success: false,
      message: `Cannot update status from '${appointment.status}'`,
    });
  }

  const requestedStatus = req.body.status;
  if (!requestedStatus || requestedStatus !== expectedNextStatus) {
    return res.status(400).json({
      success: false,
      message: `Invalid status transition from '${appointment.status}' to '${requestedStatus || ''}'. Expected '${expectedNextStatus}'.`,
    });
  }

  appointment.status = expectedNextStatus;
  await appointment.save();
  await appointment.populate('doctorId', 'name specialization');

  return res.status(200).json({
    success: true,
    message: 'Appointment status updated',
    data: appointment,
  });
});

module.exports = {
  bookAppointment,
  getMyAppointments,
  cancelAppointment,
  updateAppointmentStatus,
};
