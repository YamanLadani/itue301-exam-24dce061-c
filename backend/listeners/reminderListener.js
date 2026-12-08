const appointmentEvents = require('../events/appointmentEvents');

// Listen for newly booked appointments and simulate sending an asynchronous SMS reminder
appointmentEvents.on('appointment-booked', async (payload) => {
  try {
    const { appointmentNo, doctorName, date, timeSlot } = payload;
    console.log(`[REMINDER] start ${new Date().toISOString()} - ${appointmentNo}`);

    // Simulate async SMS gateway delay (2 seconds) without blocking the HTTP response
    await new Promise((resolve) => setTimeout(resolve, 2000));

    console.log(
      `[REMINDER] done ${new Date().toISOString()} - SMS reminder sent for ${appointmentNo} (${doctorName}, ${date}, ${timeSlot})`
    );
  } catch (err) {
    console.error('[REMINDER] error', err.message);
  }
});
