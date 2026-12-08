const mongoose = require('mongoose');
const { ALLOWED_TIME_SLOTS, VISIT_TYPES } = require('../utils/constants');

/**
 * Validates appointment booking input BEFORE any database query runs.
 * Checks doctorId ObjectId format, valid non-past date, allowed timeSlot, and visitType.
 */
function validateAppointment(req, res, next) {
  const { doctorId, date, timeSlot, visitType } = req.body;

  if (!doctorId || !mongoose.isValidObjectId(doctorId)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid doctorId format',
    });
  }

  if (!date || typeof date !== 'string') {
    return res.status(400).json({
      success: false,
      message: 'Appointment date is required in YYYY-MM-DD format',
    });
  }

  // Extract YYYY-MM-DD and ensure the calendar date is valid without JS date rollover
  const match = date.trim().match(/^(\d{4})-(\d{2})-(\d{2})(?:T.*)?$/);
  if (!match) {
    return res.status(400).json({
      success: false,
      message: 'Invalid appointment date format. Expected YYYY-MM-DD',
    });
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const parsedDate = new Date(Date.UTC(year, month - 1, day));

  if (
    Number.isNaN(parsedDate.getTime()) ||
    parsedDate.getUTCFullYear() !== year ||
    parsedDate.getUTCMonth() !== month - 1 ||
    parsedDate.getUTCDate() !== day
  ) {
    return res.status(400).json({
      success: false,
      message: 'Invalid calendar date provided',
    });
  }

  // Compare against today's date at UTC midnight
  const now = new Date();
  const todayUtc = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  if (parsedDate.getTime() < todayUtc) {
    return res.status(400).json({
      success: false,
      message: 'Appointment date cannot be in the past',
    });
  }

  if (!timeSlot || !ALLOWED_TIME_SLOTS.includes(timeSlot)) {
    return res.status(400).json({
      success: false,
      message: `Invalid timeSlot. Allowed slots: ${ALLOWED_TIME_SLOTS.join(', ')}`,
    });
  }

  const normalizedVisitType = visitType === undefined || visitType === '' ? 'in-person' : visitType;
  if (!VISIT_TYPES.includes(normalizedVisitType)) {
    return res.status(400).json({
      success: false,
      message: "Invalid visitType. Allowed values: 'in-person' or 'video'",
    });
  }

  // Pass normalized values forward to the controller
  req.body.date = `${match[1]}-${match[2]}-${match[3]}`;
  req.body.visitType = normalizedVisitType;
  return next();
}

module.exports = validateAppointment;
