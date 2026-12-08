import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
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

  const { login } = useAuth();
  const navigate = useNavigate();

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
        setSuccessMsg('Registration successful! Please log in with your credentials.');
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
      <div className="auth-card">
        <h1>{isRegisterMode ? 'Patient Registration' : 'MediSlot Login'}</h1>
        <p className="subtitle">
          {isRegisterMode
            ? 'Create a patient account to book clinic appointments.'
            : 'Sign in to book or manage your clinic appointments.'}
        </p>

        {error && <div className="alert alert-error">{error}</div>}
        {successMsg && <div className="alert alert-success">{successMsg}</div>}

        <form onSubmit={handleSubmit} className="form-stack">
          {isRegisterMode && (
            <>
              <label>
                Full Name
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Riya Verma"
                  required
                />
              </label>

              <label>
                Phone (10 digits)
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="9876543210"
                  pattern="[0-9]{10}"
                  required
                />
              </label>
            </>
          )}

          <label>
            Email
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="patient@medislot.com"
              required
            />
          </label>

          <label>
            Password
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              minLength={6}
              required
            />
          </label>

          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting
              ? 'Please wait...'
              : isRegisterMode
                ? 'Register as Patient'
                : 'Login'}
          </button>
        </form>

        <div className="auth-toggle">
          <button
            type="button"
            className="btn-link"
            onClick={() => {
              setIsRegisterMode((prev) => !prev);
              setError('');
              setSuccessMsg('');
            }}
          >
            {isRegisterMode
              ? 'Already have an account? Back to Login'
              : 'New patient? Create an account'}
          </button>
        </div>
      </div>
    </div>
  );
}
