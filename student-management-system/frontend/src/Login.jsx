import { useState } from 'react';
import { api, csrfConfig, formatApiError } from './api';
import './Login.css';

// Decorative attendance register: p = present, a = absent, h = day off.
// Five weeks, Monday to Saturday.
const REGISTER_DAYS = ['M', 'T', 'W', 'T', 'F', 'S'];
const REGISTER_CELLS = ['pppaph', 'ppppph', 'papppp', 'ppppah', 'ppppph']
  .join('')
  .split('');

function Login({ onLoginSuccess }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await api.post(
        '/api/auth/login/',
        { username, password },
        await csrfConfig()
      );

      onLoginSuccess(response.data);
    } catch (err) {
      setError(
        err.response
          ? formatApiError(err, 'Sign-in failed. Try again in a moment.')
          : "Can't reach the server. It may be waking up, so wait a minute and try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <aside className="auth-brand">
        <div className="auth-logo">
          <span className="auth-logo-mark">S</span>
          StudentHub
        </div>

        <div className="auth-pitch">
          <p className="auth-headline">
            Attendance, marks and records in one place.
          </p>
          <p className="auth-support">
            Admins manage records. Students see only their own.
          </p>

          <div className="auth-register" aria-hidden="true">
            {REGISTER_DAYS.map((day, index) => (
              <span key={`day-${index}`} className="auth-day">
                {day}
              </span>
            ))}

            {REGISTER_CELLS.map((status, index) => (
              <span
                key={index}
                className={`auth-cell auth-cell-${status}`}
                style={{ '--i': index }}
              />
            ))}
          </div>
        </div>
      </aside>

      <main className="auth-main">
        <form className="auth-form" onSubmit={handleLogin}>
          <h1 className="auth-title">Sign in</h1>
          <p className="auth-sub">
            Use the username and password from your college admin.
          </p>

          <div className="auth-field">
            <label className="auth-label" htmlFor="username">
              Username
            </label>
            <input
              id="username"
              className="auth-input"
              type="text"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              autoComplete="username"
              aria-invalid={Boolean(error)}
              aria-describedby={error ? 'login-error' : undefined}
              required
            />
          </div>

          <div className="auth-field">
            <label className="auth-label" htmlFor="password">
              Password
            </label>
            <div className="auth-password">
              <input
                id="password"
                className="auth-input"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="current-password"
                aria-invalid={Boolean(error)}
                aria-describedby={error ? 'login-error' : undefined}
                required
              />
              <button
                type="button"
                className="auth-toggle"
                onClick={() => setShowPassword((visible) => !visible)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          {error && (
            <p id="login-error" className="auth-error" role="alert">
              {error}
            </p>
          )}

          <button type="submit" className="auth-submit" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign in'}
          </button>

          <p className="auth-help">
            Forgot your password? Ask your admin to reset it.
          </p>
        </form>
      </main>
    </div>
  );
}

export default Login;