import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authService } from '../services/api';
import './Login.css';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (!email || !password) {
      setError('Please fill in all fields');
      setLoading(false);
      return;
    }

    try {
      const response = await authService.login(email, password);

      if (response.data.success) {
        const { token, user } = response.data.data;
        localStorage.setItem('auth_token', token);
        localStorage.setItem('user', JSON.stringify(user));
        window.dispatchEvent(new Event('auth-change'));

        if (user.role === 'admin') {
          navigate('/admin', { replace: true });
        } else {
          navigate('/track', { replace: true });
        }
      } else {
        setError(response.data.message || 'Login failed');
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        'Login failed. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <h1>🚚 K&J Logistics</h1>
          <p>Admin Portal</p>
        </div>

        <form onSubmit={handleLogin} className="login-form">
          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@example.com"
              disabled={loading}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              disabled={loading}
              required
            />
          </div>

          {error && (
            <div className="error-alert">
              <span>❌</span>
              {error}
            </div>
          )}

          <button type="submit" className="login-button" disabled={loading}>
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <div className="login-footer">
          <p>Need a new admin account?</p>
          <Link to="/register-admin" className="login-footer-link">
            Create admin account
          </Link>
        </div>
      </div>

      <div className="login-sidebar">
        <div className="sidebar-content">
          <h2>Welcome to K&J Logistics</h2>
          <p>
            Manage your shipments, track packages, and scale your logistics operations
            with our powerful platform.
          </p>

          <div className="features">
            <div className="feature">
              <span>✓</span>
              <p>Real-time tracking</p>
            </div>
            <div className="feature">
              <span>✓</span>
              <p>Order management</p>
            </div>
            <div className="feature">
              <span>✓</span>
              <p>Status updates</p>
            </div>
            <div className="feature">
              <span>✓</span>
              <p>Secure authentication</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
