import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/');
  }

  return (
    <header className="navbar">
      <Link to="/" className="navbar-brand">Event Booking</Link>
      <nav className="navbar-links">
        <Link to="/">Events</Link>
        {user ? (
          <>
            <Link to="/my-bookings">My Bookings</Link>
            {(user.role === 'organizer' || user.role === 'administrator') && (
              <Link to="/organizer">My Events</Link>
            )}
            {user.role === 'administrator' && <Link to="/admin">Admin</Link>}
            <span className="navbar-user">Hi, {user.full_name}</span>
            <button type="button" onClick={handleLogout} className="link-button">
              Log out
            </button>
          </>
        ) : (
          <>
            <Link to="/login">Log in</Link>
            <Link to="/register">Register</Link>
          </>
        )}
      </nav>
    </header>
  );
}
