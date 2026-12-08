# Screenshot Checklist for Exam Submission

Take the following **7 required screenshots** (plus 1 extra error-mapping screenshot):

1. **MyAppointmentsPage with cards, badges, and both filters**
   - Start backend (`npm start` in `backend/`) and frontend (`npm run dev` in `frontend/`).
   - Log in as `patient@medislot.com` / `Patient@123`.
   - Book 2 appointments (one `in-person`, one `video`), then open **My Appointments**.
   - Capture the page showing appointment cards, status pills, `VIDEO` tag, Cancel button, and both Status & Visit Type filter dropdowns.

2. **Postman `POST /appointments` 201**
   - Import `docs/postman_collection.json` into Postman.
   - Run **Login Patient** first, then **Get Doctors**, then **Book Appointment (201)**.
   - Capture the `201 Created` response showing `appointmentNo`, server-computed `fee`, and `status: "booked"`.

3. **Postman 409 Double Booking**
   - Immediately run **Double Book Same Slot (409)** with the same `doctorId`, `date`, and `timeSlot`.
   - Capture the `409 Conflict` JSON response (`"This slot is already booked for the selected doctor"`).

4. **Build Output with Separate `DoctorPanel` Chunk + DevTools Network Tab (Slow 3G)**
   - Capture terminal output of `npm run build` inside `frontend/` showing `DoctorPanel-*.js` as a separate chunk (or `docs/build-after-lazy.txt`).
   - Run `npm run preview` (or `npm run dev`), log in as `doctor@medislot.com` / `Doctor@123`, open Chrome DevTools -> **Network** -> throttle to **Slow 3G**, and navigate to `/doctor` to capture the lazy `DoctorPanel` chunk loading on demand.

5. **Postman Headers `X-Cache: MISS` then `HIT`**
   - Restart backend (or toggle doctor availability with `PATCH /doctors/:id`).
   - Run `GET /api/v1/doctors` in Postman once -> capture **Headers** tab showing `X-Cache: MISS`.
   - Run `GET /api/v1/doctors` a second time within 60 seconds -> capture **Headers** tab showing `X-Cache: HIT`.

6. **Console Log Order (`requestLogger` before `[REMINDER] done`)**
   - Watch the backend terminal while sending `POST /api/v1/appointments`.
   - Capture the terminal showing `[POST] [/api/v1/appointments] [201] [...ms]` printed **before** `[REMINDER] done ...`.

7. **MongoDB Compass / Atlas Showing a Saved `Appointment` Document**
   - Open MongoDB Compass connected to `mongodb://127.0.0.1:27017/medislot`.
   - Open the `appointments` collection and capture one saved document showing `appointmentNo`, `patientId`, `doctorId`, `date`, `timeSlot`, `visitType`, `fee`, and `status`.

8. **Extra: Error Mapping Example (`ValidationError` / `11000` / `CastError`)**
   - In Postman, send `POST /api/v1/auth/register` with an already registered email (409 `"Email already registered"`), or `GET` / `PATCH /api/v1/doctors/not-an-id` (400), or invalid fields on `/auth/register` (400 `Validation failed` with `errors` array), and capture the clean JSON error response without any stack trace.
