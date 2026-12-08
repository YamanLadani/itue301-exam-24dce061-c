// Purely presentational appointment card (never calls the API directly)
const STATUS_COLOR_MAP = {
  booked: '#2563eb', // blue
  'checked-in': '#0d9488', // teal
  'in-consultation': '#ea580c', // orange
  completed: '#16a34a', // green
  cancelled: '#6b7280', // grey
};

// Format ISO date string using UTC parts to avoid local timezone day shifts
function formatDateUTC(dateInput) {
  const iso =
    typeof dateInput === 'string' ? dateInput : new Date(dateInput).toISOString();
  const datePart = iso.split('T')[0];
  const [year, month, day] = datePart.split('-');
  if (!year || !month || !day) return iso;
  return `${day}/${month}/${year}`;
}

export default function AppointmentCard({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
}) {
  const badgeColor = STATUS_COLOR_MAP[status] || '#6b7280';

  return (
    <article className="appointment-card">
      <div className="card-header">
        <div className="card-id-group">
          <span className="appointment-no">{appointmentNo}</span>
          {visitType === 'video' && <span className="video-tag">VIDEO</span>}
        </div>
        <span className="status-pill" style={{ backgroundColor: badgeColor }}>
          {status}
        </span>
      </div>

      <h3 className="card-doctor">{doctorName}</h3>

      <div className="card-details">
        <div className="detail-item">
          <span className="detail-label">Date</span>
          <span className="detail-value">{formatDateUTC(date)}</span>
        </div>

        <div className="detail-item">
          <span className="detail-label">Time Slot</span>
          <span className="detail-value">{timeSlot}</span>
        </div>

        <div className="detail-item">
          <span className="detail-label">Visit Type</span>
          <span className="detail-value">{visitType}</span>
        </div>

        <div className="detail-item">
          <span className="detail-label">Fee</span>
          <span className="detail-value">₹{fee}</span>
        </div>
      </div>

      {status === 'booked' && (
        <div className="card-actions">
          <button
            type="button"
            className="btn btn-danger-outline btn-sm"
            onClick={() => onCancel(appointmentNo)}
          >
            Cancel
          </button>
        </div>
      )}
    </article>
  );
}
