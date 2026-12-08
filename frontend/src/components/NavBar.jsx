import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { token, user, role, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/');
  }

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <Link to={token ? (role === 'doctor' ? '/doctor' : '/my-appointments') : '/'}>
          MediSlot
        </Link>
      </div>

      <div className="navbar-links">
        {!token && <Link to="/">Login</Link>}

        {token && role === 'patient' && (
          <>
            <Link to="/book">Book Appointment</Link>
            <Link to="/my-appointments">My Appointments</Link>
          </>
        )}

        {token && role === 'doctor' && <Link to="/doctor">Doctor Panel</Link>}

        {token && (
          <div className="navbar-user">
            <span className="user-badge">
              {user?.name} ({role})
            </span>
            <button type="button" className="btn btn-secondary" onClick={handleLogout}>
              Logout
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}
