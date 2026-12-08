import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiRequest } from '../api/api';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { token, user, role, login } = useAuth();
  const navigate = useNavigate();

  function switchMode(registerFlag) {
    setIsRegisterMode(registerFlag);
    setError('');
    setSuccessMsg('');
  }

  function fillDemoCredentials(demoEmail, demoPassword) {
    setIsRegisterMode(false);
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError('');
    setSuccessMsg('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setSubmitting(true);

    try {
      if (isRegisterMode) {
        await apiRequest('/auth/register', {
          method: 'POST',
          body: JSON.stringify({ name, email, password, phone }),
        });
        setSuccessMsg('Registration successful! Sign in with your new account.');
        setIsRegisterMode(false);
        setPassword('');
      } else {
        const res = await apiRequest('/auth/login', {
          method: 'POST',
          body: JSON.stringify({ email, password }),
        });
        login(res.token, res.user);
        if (res.user.role === 'doctor') {
          navigate('/doctor');
        } else {
          navigate('/book');
        }
      }
    } catch (err) {
      const detail = err.data?.errors?.length ? ` (${err.data.errors.join(', ')})` : '';
      setError(`${err.message}${detail}`);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="page-container">
      <div className="auth-layout">
        {/* Left Clinic Overview Panel */}
        <section className="auth-hero">
          <span className="hero-pill">MediSlot Smart Clinic</span>
          <h2>Book clinic &amp; video consultations in seconds.</h2>
          <p>
            Choose from verified specialists, lock in morning slots without waiting in
            queue, and manage your upcoming visits from one place.
          </p>

          <ul className="hero-highlights">
            <li>
              <span className="hero-check">✓</span>
              Morning clinic slots from 09:00 to 12:30
            </li>
            <li>
              <span className="hero-check">✓</span>
              20% instant discount on Video Consultations
            </li>
            <li>
              <span className="hero-check">✓</span>
              Instant appointment number &amp; easy one-click cancellation
            </li>
          </ul>
        </section>

        {/* Right Sign-In / Registration Card */}
        <section className="auth-card">
          {token && user && (
            <div className="alert alert-info" style={{ marginBottom: '1.25rem' }}>
              <div>
                Signed in as <strong>{user.name}</strong> ({role}).{' '}
                <Link
                  to={role === 'doctor' ? '/doctor' : '/my-appointments'}
                  style={{ fontWeight: 700, textDecoration: 'underline' }}
                >
                  Continue to dashboard
                </Link>
              </div>
            </div>
          )}

          <div className="auth-tabs" role="tablist" aria-label="Authentication mode">
            <button
              type="button"
              role="tab"
              aria-selected={!isRegisterMode}
              className={`auth-tab ${!isRegisterMode ? 'active' : ''}`}
              onClick={() => switchMode(false)}
            >
              Sign In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={isRegisterMode}
              className={`auth-tab ${isRegisterMode ? 'active' : ''}`}
              onClick={() => switchMode(true)}
            >
              Create Account
            </button>
          </div>

          <div className="page-title-block" style={{ marginBottom: '1.25rem' }}>
            <h1 style={{ fontSize: '1.4rem' }}>
              {isRegisterMode ? 'Patient Registration' : 'Welcome back'}
            </h1>
            <p className="subtitle">
              {isRegisterMode
                ? 'Register as a patient to start booking slots.'
                : 'Enter your credentials to access your MediSlot portal.'}
            </p>
          </div>

          {error && (
            <div className="alert alert-error" style={{ marginBottom: '1rem' }}>
              {error}
            </div>
          )}
          {successMsg && (
            <div className="alert alert-success" style={{ marginBottom: '1rem' }}>
              {successMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="form-stack">
            {isRegisterMode && (
              <>
                <div className="form-field">
                  <label htmlFor="auth-name">Full Name</label>
                  <input
                    id="auth-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Riya Verma"
                    required
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="auth-phone">Mobile Number</label>
                  <input
                    id="auth-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="9876543210"
                    pattern="[0-9]{10}"
                    required
                  />
                  <span className="field-hint">10-digit mobile number without spaces</span>
                </div>
              </>
            )}

            <div className="form-field">
              <label htmlFor="auth-email">Email Address</label>
              <input
                id="auth-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="patient@medislot.com"
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="auth-password">Password</label>
              <input
                id="auth-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                minLength={6}
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-block"
              disabled={submitting}
            >
              {submitting
                ? 'Please wait...'
                : isRegisterMode
                  ? 'Register as Patient'
                  : 'Sign In'}
            </button>
          </form>

          {!isRegisterMode && (
            <div className="demo-box">
              <div className="demo-box-title">Quick Demo Autofill</div>
              <div className="demo-buttons">
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() =>
                    fillDemoCredentials('patient@medislot.com', 'Patient@123')
                  }
                >
                  Patient Demo
                </button>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() =>
                    fillDemoCredentials('doctor@medislot.com', 'Doctor@123')
                  }
                >
                  Doctor Demo
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
