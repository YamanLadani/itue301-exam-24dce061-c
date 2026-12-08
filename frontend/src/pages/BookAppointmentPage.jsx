import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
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
      <div className="form-card">
        <h1>Book Appointment</h1>

        {loadingDoctors && <p>Loading doctors...</p>}
        {doctorsError && <div className="alert alert-error">{doctorsError}</div>}

        {!loadingDoctors && !doctorsError && (
          <form onSubmit={handleSubmit} className="form-stack">
            <label>
              Select Doctor
              <select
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
            </label>

            <label>
              Appointment Date
              <input
                type="date"
                value={date}
                min={todayMin}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </label>

            <label>
              Time Slot
              <select
                value={timeSlot}
                onChange={(e) => setTimeSlot(e.target.value)}
                required
              >
                {ALLOWED_TIME_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Visit Type
              <select
                value={visitType}
                onChange={(e) => setVisitType(e.target.value)}
              >
                <option value="in-person">In-Person (Full Fee)</option>
                <option value="video">Video Consultation (20% Off)</option>
              </select>
            </label>

            <div className="fee-preview">
              Payable fee: <strong>₹{fee}</strong>
            </div>

            {submitError && <div className="alert alert-error">{submitError}</div>}
            {bookedAppointmentNo && (
              <div className="alert alert-success">
                Appointment booked! Your Appointment No:{' '}
                <strong>{bookedAppointmentNo}</strong>
              </div>
            )}

            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting || !doctorId}
            >
              {submitting ? 'Booking...' : 'Confirm Booking'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
