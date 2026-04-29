import { Link, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { authService } from '../services/api';
import './Navbar.css';

export default function Navbar() {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const syncUser = () => {
      const storedUser = localStorage.getItem('user');
      setUser(storedUser ? JSON.parse(storedUser) : null);
    };

    syncUser();
    window.addEventListener('auth-change', syncUser);
    window.addEventListener('storage', syncUser);

    return () => {
      window.removeEventListener('auth-change', syncUser);
      window.removeEventListener('storage', syncUser);
    };
  }, []);

  const handleLogout = async () => {
    try {
      await authService.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      localStorage.removeItem('auth_token');
      localStorage.removeItem('user');
      setUser(null);
      window.dispatchEvent(new Event('auth-change'));
      navigate('/');
    }
  };

  const isAdmin = user?.role === 'admin';

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to={isAdmin ? '/admin' : '/'} className="navbar-logo">
          K&J Logistics
        </Link>

        <ul className="navbar-menu">
          {isAdmin ? (
            <>
              <li>
                <Link to="/admin" className="navbar-link">
                  Dashboard
                </Link>
              </li>
              <li>
                <Link to="/admin/inquiries" className="navbar-link">
                  Inquiries
                </Link>
              </li>
              <li>
                <Link to="/admin/orders" className="navbar-link">
                  Orders
                </Link>
              </li>
              <li>
                <span className="navbar-user">Hi, {user.name}</span>
              </li>
              <li>
                <button onClick={handleLogout} className="navbar-logout-btn">
                  Logout
                </button>
              </li>
            </>
          ) : (
            <>
              <li>
                <Link to="/" className="navbar-link">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/track" className="navbar-link">
                  Track
                </Link>
              </li>
              <li>
                <Link to="/inquiry" className="navbar-link">
                  Inquiry
                </Link>
              </li>
            </>
          )}
        </ul>
      </div>
    </nav>
  );
}
