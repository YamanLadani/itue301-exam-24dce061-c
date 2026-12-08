import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiRequest } from '../api/api';
import { useAuth } from '../context/AuthContext';
import AppointmentCard from '../components/AppointmentCard';

export default function MyAppointmentsPage() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');

  const [statusFilter, setStatusFilter] = useState('All');
  const [visitTypeFilter, setVisitTypeFilter] = useState('All');

  const { logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;

    async function fetchMyAppointments() {
      setLoading(true);
      setError('');
      try {
        const res = await apiRequest('/appointments/my');
        if (!active) return;
        setAppointments(res.data || []);
      } catch (err) {
        if (!active) return;
        if (err.status === 401) {
          logout();
          navigate('/');
          return;
        }
        setError('Unable to load your appointments. Please try again.');
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchMyAppointments();
    return () => {
      active = false;
    };
  }, [logout, navigate]);

  async function handleCancel(appointmentNo) {
    setActionError('');
    const target = appointments.find((a) => a.appointmentNo === appointmentNo);
    if (!target) return;

    try {
      const res = await apiRequest(`/appointments/${target._id}/cancel`, {
        method: 'PATCH',
      });
      const updated = res.data;
      setAppointments((prev) =>
        prev.map((item) => (item._id === updated._id ? updated : item))
      );
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/');
        return;
      }
      setActionError(err.message || 'Failed to cancel appointment.');
    }
  }

  // Client-side combined filters (no extra API calls)
  const filteredAppointments = appointments.filter(
    (a) =>
      (statusFilter === 'All' || a.status === statusFilter) &&
      (visitTypeFilter === 'All' || a.visitType === visitTypeFilter)
  );

  // Summary counts derived during render
  const bookedCount = appointments.filter((a) => a.status === 'booked').length;
  const completedCount = appointments.filter((a) => a.status === 'completed').length;
  const videoCount = appointments.filter((a) => a.visitType === 'video').length;

  return (
    <div className="page-container">
      <div className="page-header">
        <div className="page-title-block">
          <h1>My Appointments</h1>
          <p className="subtitle">
            Track upcoming consultations, filter by status or visit type, and manage
            bookings.
          </p>
        </div>

        <Link to="/book" className="btn btn-primary btn-sm">
          + Book New Appointment
        </Link>
      </div>

      {/* Quick Summary Stats */}
      {!loading && !error && (
        <div className="stats-strip">
          <div className="stat-card">
            <div className="stat-label">Total</div>
            <div className="stat-value">{appointments.length}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Upcoming (Booked)</div>
            <div className="stat-value">{bookedCount}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Completed</div>
            <div className="stat-value">{completedCount}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Video Visits</div>
            <div className="stat-value">{videoCount}</div>
          </div>
        </div>
      )}

      {/* Filter Toolbar */}
      <div className="filters-panel">
        <div className="filters-bar">
          <label className="filter-group">
            <span>Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All</option>
              <option value="booked">booked</option>
              <option value="checked-in">checked-in</option>
              <option value="in-consultation">in-consultation</option>
              <option value="completed">completed</option>
              <option value="cancelled">cancelled</option>
            </select>
          </label>

          <label className="filter-group">
            <span>Visit Type:</span>
            <select
              value={visitTypeFilter}
              onChange={(e) => setVisitTypeFilter(e.target.value)}
            >
              <option value="All">All</option>
              <option value="in-person">in-person</option>
              <option value="video">video</option>
            </select>
          </label>
        </div>

        <span className="results-count">
          Showing {filteredAppointments.length} of {appointments.length}
        </span>
      </div>

      {actionError && (
        <div className="alert alert-error" style={{ marginBottom: '1rem' }}>
          {actionError}
        </div>
      )}

      {loading ? (
        <div className="cards-grid" aria-busy="true" aria-label="Loading appointments">
          <div className="skeleton-card" />
          <div className="skeleton-card" />
          <div className="skeleton-card" />
        </div>
      ) : error ? (
        <div className="alert alert-error">{error}</div>
      ) : filteredAppointments.length === 0 ? (
        <div className="empty-state">
          <h3>No appointments found</h3>
          <p>
            {appointments.length === 0
              ? 'You have not booked any appointments yet.'
              : 'No appointments match your selected filters.'}
          </p>
          {appointments.length === 0 ? (
            <Link to="/book" className="btn btn-primary btn-sm">
              Book Your First Slot
            </Link>
          ) : (
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => {
                setStatusFilter('All');
                setVisitTypeFilter('All');
              }}
            >
              Reset Filters
            </button>
          )}
        </div>
      ) : (
        <div className="cards-grid">
          {filteredAppointments.map((appt) => (
            <AppointmentCard
              key={appt._id}
              appointmentNo={appt.appointmentNo}
              doctorName={appt.doctorId?.name || 'Doctor'}
              date={appt.date}
              timeSlot={appt.timeSlot}
              visitType={appt.visitType}
              status={appt.status}
              fee={appt.fee}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </div>
  );
}
