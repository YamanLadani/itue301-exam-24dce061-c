const EventEmitter = require('events');

class AppointmentEvents extends EventEmitter {}

// Export one shared EventEmitter instance across the application
const appointmentEvents = new AppointmentEvents();

// Prevent an unhandled 'error' event from crashing the Node.js process
appointmentEvents.on('error', (err) => {
  console.error('[EVENTS] AppointmentEvents error:', err.message);
});

module.exports = appointmentEvents;
