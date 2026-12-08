import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiRequest } from '../api/api';
import { useAuth } from '../context/AuthContext';

// Duplicated from backend shared constant as specified
const ALLOWED_TIME_SLOTS = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30',
];

function getTodayDateString() {
  const now = new Date();
  const year = now.getUTCFullYear();
  const month = String(now.getUTCMonth() + 1).padStart(2, '0');
  const day = String(now.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export default function BookAppointmentPage() {
  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [doctorsError, setDoctorsError] = useState('');

  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState(getTodayDateString);
  const [timeSlot, setTimeSlot] = useState(ALLOWED_TIME_SLOTS[0]);
  const [visitType, setVisitType] = useState('in-person');

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [bookedAppointmentNo, setBookedAppointmentNo] = useState('');

  const { logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;

    async function fetchDoctors() {
      setLoadingDoctors(true);
      setDoctorsError('');
      try {
        const res = await apiRequest('/doctors');
        if (!active) return;
        const list = res.data || [];
        setDoctors(list);
        const firstAvailable = list.find((d) => d.isAvailable);
        if (firstAvailable) {
          setDoctorId(firstAvailable._id);
        }
      } catch (err) {
        if (!active) return;
        setDoctorsError(err.message || 'Unable to load doctors.');
      } finally {
        if (active) setLoadingDoctors(false);
      }
    }

    fetchDoctors();
    return () => {
      active = false;
    };
  }, []);

  // Derive payable fee directly during render (not stored in state or useEffect)
  const selectedDoctor = doctors.find((d) => d._id === doctorId);
  const fee = selectedDoctor
    ? visitType === 'video'
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee
    : 0;

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitError('');
    setBookedAppointmentNo('');
    setSubmitting(true);

    try {
      const res = await apiRequest('/appointments', {
        method: 'POST',
        body: JSON.stringify({
          doctorId,
          date,
          timeSlot,
          visitType,
        }),
      });
      setBookedAppointmentNo(res.data?.appointmentNo || '');
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/');
        return;
      }
      setSubmitError(err.message || 'Failed to book appointment.');
    } finally {
      setSubmitting(false);
    }
  }

  const todayMin = getTodayDateString();

  return (
    <div className="page-container">
      <div className="page-header">
        <div className="page-title-block">
          <h1>Book an Appointment</h1>
          <p className="subtitle">
            Pick a specialist, choose a morning slot, and confirm your visit type.
          </p>
        </div>
        <Link to="/my-appointments" className="btn btn-outline btn-sm">
          View My Appointments
        </Link>
      </div>

      {loadingDoctors && (
        <div className="cards-grid">
          <div className="skeleton-card" />
          <div className="skeleton-card" />
        </div>
      )}

      {doctorsError && <div className="alert alert-error">{doctorsError}</div>}

      {!loadingDoctors && !doctorsError && (
        <form onSubmit={handleSubmit} className="booking-layout">
          {/* Left Column: Booking Form Inputs */}
          <div className="surface-card form-stack">
            <div className="form-field">
              <label htmlFor="doctor-select">1. Select Doctor</label>
              <select
                id="doctor-select"
                value={doctorId}
                onChange={(e) => setDoctorId(e.target.value)}
                required
              >
                <option value="" disabled>
                  -- Choose a doctor --
                </option>
                {doctors.map((doc) => (
                  <option key={doc._id} value={doc._id} disabled={!doc.isAvailable}>
                    {doc.name} ({doc.specialization}) - ₹{doc.consultationFee}
                    {!doc.isAvailable ? ' [Unavailable]' : ''}
                  </option>
                ))}
              </select>
            </div>

            {selectedDoctor && (
              <div className="doctor-preview-card">
                <div>
                  <div className="doctor-preview-name">{selectedDoctor.name}</div>
                  <div className="doctor-preview-spec">
                    {selectedDoctor.specialization}
                  </div>
                </div>
                <div className="doctor-preview-fee">
                  Base Fee: ₹{selectedDoctor.consultationFee}
                </div>
              </div>
            )}

            <div className="form-field">
              <label htmlFor="appointment-date">2. Appointment Date</label>
              <input
                id="appointment-date"
                type="date"
                value={date}
                min={todayMin}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>

            <div className="form-field">
              <span className="field-label">3. Choose Time Slot</span>
              <div className="slots-grid" role="group" aria-label="Time slots">
                {ALLOWED_TIME_SLOTS.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    className={`slot-pill ${timeSlot === slot ? 'selected' : ''}`}
                    onClick={() => setTimeSlot(slot)}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </div>

            <div className="form-field">
              <span className="field-label">4. Visit Type</span>
              <div className="visit-type-grid" role="group" aria-label="Visit type">
                <button
                  type="button"
                  className={`visit-card ${visitType === 'in-person' ? 'selected' : ''}`}
                  onClick={() => setVisitType('in-person')}
                >
                  <div className="visit-card-head">
                    <span className="visit-card-title">In-Person Visit</span>
                  </div>
                  <span className="visit-card-sub">
                    Standard clinic consultation fee
                  </span>
                </button>

                <button
                  type="button"
                  className={`visit-card ${visitType === 'video' ? 'selected' : ''}`}
                  onClick={() => setVisitType('video')}
                >
                  <div className="visit-card-head">
                    <span className="visit-card-title">Video Consultation</span>
                    <span className="discount-badge">20% OFF</span>
                  </div>
                  <span className="visit-card-sub">
                    Consult online from anywhere
                  </span>
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Live Summary & Submit */}
          <aside className="summary-card">
            <h2 className="summary-title">Booking Summary</h2>

            <div className="summary-rows">
              <div className="summary-row">
                <span className="summary-row-label">Doctor</span>
                <span className="summary-row-value">
                  {selectedDoctor ? selectedDoctor.name : 'Not selected'}
                </span>
              </div>
              <div className="summary-row">
                <span className="summary-row-label">Specialization</span>
                <span className="summary-row-value">
                  {selectedDoctor ? selectedDoctor.specialization : '-'}
                </span>
              </div>
              <div className="summary-row">
                <span className="summary-row-label">Date</span>
                <span className="summary-row-value">{date}</span>
              </div>
              <div className="summary-row">
                <span className="summary-row-label">Time Slot</span>
                <span className="summary-row-value">{timeSlot}</span>
              </div>
              <div className="summary-row">
                <span className="summary-row-label">Visit Type</span>
                <span className="summary-row-value">
                  {visitType === 'video' ? 'Video (20% Off)' : 'In-Person'}
                </span>
              </div>
            </div>

            <div className="fee-preview">
              <span>Payable fee:</span>
              <strong className="fee-amount">₹{fee}</strong>
            </div>

            {submitError && (
              <div className="alert alert-error" style={{ marginBottom: '1rem' }}>
                {submitError}
              </div>
            )}

            {bookedAppointmentNo && (
              <div className="alert alert-success" style={{ marginBottom: '1rem' }}>
                <div>
                  Appointment booked! Your Appointment No:{' '}
                  <strong>{bookedAppointmentNo}</strong>
                  <div style={{ marginTop: '0.45rem' }}>
                    <Link
                      to="/my-appointments"
                      style={{ fontWeight: 700, textDecoration: 'underline' }}
                    >
                      Go to My Appointments →
                    </Link>
                  </div>
                </div>
              </div>
            )}

            <button
              type="submit"
              className="btn btn-primary btn-block"
              disabled={submitting || !doctorId}
            >
              {submitting ? 'Booking...' : 'Confirm Booking'}
            </button>
          </aside>
        </form>
      )}
    </div>
  );
}
