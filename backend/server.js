require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const requestLogger = require('./middleware/requestLogger');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');

// Register async appointment reminder listener once at startup
require('./listeners/reminderListener');

const authRoutes = require('./routes/authRoutes');
const doctorRoutes = require('./routes/doctorRoutes');
const appointmentRoutes = require('./routes/appointmentRoutes');

const app = express();

// 1. Global request logger FIRST so every request and response time is logged
app.use(requestLogger);

// 2. CORS and JSON body parser (allow configured origin plus local Vite ports)
const configuredOrigin = process.env.CORS_ORIGIN || 'http://localhost:5173';
const allowedOrigins = [
  configuredOrigin,
  'http://localhost:5173',
  'http://localhost:5174',
  'http://localhost:4173',
  'http://127.0.0.1:5173',
  'http://127.0.0.1:5174',
  'http://127.0.0.1:4173',
];
app.use(
  cors({
    origin(origin, callback) {
      // Allow requests with no Origin header (curl, Postman) or listed Vite origins
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error('Not allowed by CORS'));
    },
    exposedHeaders: ['X-Cache'],
  })
);
app.use(express.json());

// 3. API Routes under /api/v1/
app.get('/api/v1/health', (req, res) => {
  res.status(200).json({ success: true, status: 'ok' });
});

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/doctors', doctorRoutes);
app.use('/api/v1/appointments', appointmentRoutes);

// 4. 404 handler for unknown routes, then global error handler LAST
app.use(notFound);
app.use(errorHandler);

// Safety handler for unhandled promise rejections
process.on('unhandledRejection', (reason) => {
  console.error('[PROCESS] Unhandled Rejection:', reason);
});

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`[SERVER] MediSlot backend running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('[SERVER] Failed to start:', err.message);
    process.exit(1);
  }
}

startServer();
