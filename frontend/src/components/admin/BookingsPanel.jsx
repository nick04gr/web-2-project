import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { fetchAllBookings, cancelBooking } from '../../api/bookings';

export default function BookingsPanel() {
  const { token } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [busyId, setBusyId] = useState(null);

  function load() {
    setLoading(true);
    setError(null);
    fetchAllBookings(token)
      .then((data) => setBookings(data.bookings))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(load, []);

  async function handleCancel(id) {
    setBusyId(id);
    setError(null);
    try {
      await cancelBooking(id, token);
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  if (loading) return <p>Loading bookings...</p>;

  return (
    <div>
      {error && <p className="error-text">{error}</p>}
      {bookings.length === 0 && <p>No bookings in the system yet.</p>}

      <ul className="booking-list">
        {bookings.map((b) => (
          <li key={b.id} className="booking-item">
            <div>
              <Link to={`/events/${b.event_id}`}><strong>{b.event_title}</strong></Link>
              <p className="event-detail-meta">
                {b.user_name} ({b.user_email}) &mdash; {b.seats_booked} seat{b.seats_booked === 1 ? '' : 's'}
              </p>
              <p className="event-detail-meta">
                status: <span className={b.status === 'cancelled' ? 'sold-out' : ''}>{b.status}</span>
              </p>
            </div>
            {b.status === 'active' && (
              <button type="button" onClick={() => handleCancel(b.id)} disabled={busyId === b.id}>
                {busyId === b.id ? 'Cancelling...' : 'Cancel'}
              </button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
