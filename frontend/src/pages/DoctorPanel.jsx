export default function DoctorPanel() {
  return (
    <div className="page-container" style={{ maxWidth: '720px' }}>
      <div className="surface-card">
        <div className="page-title-block">
          <h1>Doctor Panel</h1>
          <p className="subtitle">
            Consultation status updates and doctor availability toggles are managed
            through the Doctor API endpoints.
          </p>
        </div>

        <div className="workflow-steps" aria-label="Consultation status progression">
          <span className="status-pill" style={{ backgroundColor: '#2563eb' }}>
            booked
          </span>
          <span className="workflow-arrow">→</span>
          <span className="status-pill" style={{ backgroundColor: '#0d9488' }}>
            checked-in
          </span>
          <span className="workflow-arrow">→</span>
          <span className="status-pill" style={{ backgroundColor: '#ea580c' }}>
            in-consultation
          </span>
          <span className="workflow-arrow">→</span>
          <span className="status-pill" style={{ backgroundColor: '#16a34a' }}>
            completed
          </span>
        </div>
      </div>
    </div>
  );
}
