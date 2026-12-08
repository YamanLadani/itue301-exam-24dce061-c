import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { token, user, role, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  function handleLogout() {
    logout();
    navigate('/');
  }

  // Extract up to 2 initials for the user avatar chip
  const initials = (user?.name || 'U')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <div className="navbar-brand">
          <Link
            to={token ? (role === 'doctor' ? '/doctor' : '/my-appointments') : '/'}
          >
            <span className="brand-logo" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path
                  d="M12 5v14M5 12h14"
                  stroke="currentColor"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                />
              </svg>
            </span>
            <span className="brand-text">
              <span className="brand-name">MediSlot</span>
              <span className="brand-tagline">Clinic Portal</span>
            </span>
          </Link>
        </div>

        <nav className="navbar-links" aria-label="Primary navigation">
          {!token && (
            <Link
              to="/"
              className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}
            >
              Login
            </Link>
          )}

          {token && role === 'patient' && (
            <>
              <Link
                to="/book"
                className={`nav-link ${location.pathname === '/book' ? 'active' : ''}`}
              >
                Book Appointment
              </Link>
              <Link
                to="/my-appointments"
                className={`nav-link ${
                  location.pathname === '/my-appointments' ? 'active' : ''
                }`}
              >
                My Appointments
              </Link>
            </>
          )}

          {token && role === 'doctor' && (
            <Link
              to="/doctor"
              className={`nav-link ${location.pathname === '/doctor' ? 'active' : ''}`}
            >
              Doctor Panel
            </Link>
          )}

          {token && (
            <div className="navbar-user">
              <div className="user-chip">
                <span className="user-avatar" aria-hidden="true">
                  {initials}
                </span>
                <div className="user-meta">
                  <span className="user-name">{user?.name}</span>
                  <span className="user-role">{role}</span>
                </div>
              </div>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={handleLogout}
              >
                Logout
              </button>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
