# MediSlot Clinic Appointment Booking System

A full-stack clinic appointment booking web application built with Node.js, Express, MongoDB/Mongoose, and React (Vite).

## Tech Stack
- **Frontend:** React 18, Vite, `react-router-dom`, `fetch` API, React Context API (no Redux)
- **Backend:** Node.js, Express.js (CommonJS), Mongoose, `bcryptjs`, `jsonwebtoken`, `node-cache`, `dotenv`, `cors`
- **Database:** MongoDB (via Mongoose)

## Folder Structure
```text
.
├── .gitignore
├── README.md
├── docs/
│   ├── build-before-lazy.txt
│   ├── build-after-lazy.txt
│   ├── postman_collection.json
│   └── SCREENSHOT_CHECKLIST.md
├── backend/
│   ├── server.js
│   ├── package.json
│   ├── .env.example
│   ├── config/db.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Doctor.js
│   │   └── Appointment.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── doctorRoutes.js
│   │   └── appointmentRoutes.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── doctorController.js
│   │   └── appointmentController.js
│   ├── middleware/
│   │   ├── requestLogger.js
│   │   ├── authGuard.js
│   │   ├── authorize.js
│   │   ├── validateAppointment.js
│   │   ├── notFound.js
│   │   └── errorHandler.js
│   ├── events/appointmentEvents.js
│   ├── listeners/reminderListener.js
│   ├── utils/
│   │   ├── asyncHandler.js
│   │   ├── cache.js
│   │   ├── constants.js
│   │   └── fee.js
│   ├── seed/seed.js
│   └── scripts/measureCache.js
└── frontend/
    ├── package.json
    ├── vite.config.js
    ├── .env.example
    ├── index.html
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── api/api.js
        ├── context/AuthContext.jsx
        ├── components/
        │   ├── AppointmentCard.jsx
        │   ├── NavBar.jsx
        │   └── ProtectedRoute.jsx
        ├── pages/
        │   ├── LoginPage.jsx
        │   ├── BookAppointmentPage.jsx
        │   ├── MyAppointmentsPage.jsx
        │   └── DoctorPanel.jsx
        └── styles/index.css
```

## MongoDB Setup
1. **Local MongoDB:** Ensure `mongod` is running locally on `mongodb://127.0.0.1:27017` (or start MongoDB service), then set `MONGO_URI=mongodb://127.0.0.1:27017/medislot` in `backend/.env`.
2. **MongoDB Atlas:** Create a cluster, copy the SRV connection string, and set `MONGO_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/medislot` in `backend/.env`.
3. **Seed initial data:** Run `npm run seed` inside `backend/` (creates 4 doctors including 1 unavailable, plus doctor, admin, and patient users).

## Run Instructions

### Backend
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your MONGO_URI and JWT_SECRET if needed
npm run seed
npm start
```
*(You can also run `node server.js` directly or `npm run dev` with nodemon.)*

### Frontend
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

## Demo Credentials
| Role    | Email                   | Password     |
| ------- | ----------------------- | ------------ |
| Doctor  | `doctor@medislot.com`   | `Doctor@123` |
| Admin   | `admin@medislot.com`    | `Admin@123`  |
| Patient | `patient@medislot.com`  | `Patient@123`|

## API Endpoints (`/api/v1`)
| Method | Endpoint                   | Auth / Role              | Description                                     |
| ------ | -------------------------- | ------------------------ | ----------------------------------------------- |
| GET    | `/health`                  | Public                   | Health check                                    |
| POST   | `/auth/register`           | Public                   | Register a new patient (forces `role: patient`) |
| POST   | `/auth/login`              | Public                   | Login and receive JWT (`1h` expiry)             |
| GET    | `/doctors`                 | Public                   | List doctors (`NodeCache` 60s, `X-Cache` header)|
| PATCH  | `/doctors/:id`             | `authGuard` + `doctor`   | Toggle `isAvailable` and invalidate cache       |
| POST   | `/appointments`            | `authGuard` + `patient`  | Book appointment, compute fee, emit reminder    |
| GET    | `/appointments/my`         | `authGuard` + `patient`  | List logged-in patient's appointments           |
| PATCH  | `/appointments/:id/cancel` | `authGuard` (owner only) | Cancel a `booked` appointment                   |
| PATCH  | `/appointments/:id/status` | `authGuard` + `doctor`   | Advance status one step forward                 |

---

## 1. Richardson Maturity Model
**Level Reached: Level 2 (HTTP Verbs + Status Codes over Resource URIs, without HATEOAS)**
All endpoints represent distinct resources (`/doctors`, `/appointments`, `/appointments/:id/cancel`) manipulated via standard HTTP methods (`GET`, `POST`, `PATCH`) rather than a single RPC endpoint. Responses return semantically accurate HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`), while hypermedia links (Level 3 HATEOAS) are omitted.

## 2. Frontend Bundle-Size Comparison (Lazy Loading `DoctorPanel`)
| Build State          | Main JS Bundle (`index-*.js`) | Main Gzip | Separate Chunk (`DoctorPanel-*.js`) |
| -------------------- | ----------------------------- | --------- | ----------------------------------- |
| Before lazy loading  | 175.20 kB                     | 56.79 kB  | None (bundled in main)              |
| After lazy loading   | 176.06 kB                     | 57.24 kB  | 0.38 kB (gzip: 0.27 kB)             |

*(Captured in `docs/build-before-lazy.txt` and `docs/build-after-lazy.txt`.)*

## 3. Cache Timing (`GET /api/v1/doctors`)
Pre-filled with measurements from `node backend/scripts/measureCache.js` (you may re-verify or update with Postman timings):

| Run | Cache MISS (`X-Cache: MISS`) | Cache HIT (`X-Cache: HIT`) |
| --- | ---------------------------- | -------------------------- |
| 1   | 3.94 ms                      | 1.79 ms                    |
| 2   | 3.57 ms                      | 1.63 ms                    |
| 3   | 2.26 ms                      | 0.80 ms                    |
| **Average** | **3.26 ms**          | **1.41 ms**                |

Cache HITs are roughly 2.3x faster (1.41 ms vs 3.26 ms) because serving serialized data from in-memory `node-cache` eliminates the MongoDB network round-trip and query execution.

## 4. Scaling Analysis (3 Instances Behind a Load Balancer)
With 3 Node.js instances behind a load balancer, in-process `node-cache` becomes inconsistent because invalidating a doctor on one instance leaves stale data in the other two, so it should be replaced with a shared Redis cache (or pub/sub invalidation). Similarly, an in-process `EventEmitter` only exists inside the instance handling the request and loses pending reminders on a crash, so reminders should be pushed to a durable message broker (such as BullMQ/Redis, RabbitMQ, or SQS) processed by background workers. Because the `findOne`-then-`save` slot check has a race condition across concurrent instances, uniqueness must be enforced at the database layer using the partial unique index on `{ doctorId, date, timeSlot }` (catching duplicate key `11000` and returning `409`). Together with already stateless JWT authentication, removing local cache, event, and session state ensures any instance can handle any request interchangeably.

## Error Mapping Examples
**ValidationError (`400 Bad Request`):**
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    "Please provide a valid email address",
    "Password must be at least 6 characters"
  ]
}
```

**Duplicate Email (`409 Conflict`, Mongo error code `11000`):**
```json
{
  "success": false,
  "message": "Email already registered"
}
```

**CastError (`400 Bad Request`):**
```json
{
  "success": false,
  "message": "Invalid _id value"
}
```
