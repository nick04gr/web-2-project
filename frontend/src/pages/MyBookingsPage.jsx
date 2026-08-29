import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { fetchMyBookings, cancelBooking } from '../api/bookings';

function formatDateTime(iso) {
  return new Date(iso).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
}

export default function MyBookingsPage() {
  const { token } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);

  function load() {
    setLoading(true);
    setError(null);
    fetchMyBookings(token)
      .then((data) => setBookings(data.bookings))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(load, [token]);

  async function handleCancel(id) {
    setCancellingId(id);
    setError(null);
    try {
      await cancelBooking(id, token);
      load(); // re-fetch so the list and event's seat count reflect the cancellation
    } catch (err) {
      setError(err.message);
    } finally {
      setCancellingId(null);
    }
  }

  if (loading) return <p className="page">Loading...</p>;

  return (
    <div className="page">
      <h1>My Bookings</h1>
      {error && <p className="error-text">{error}</p>}
      {bookings.length === 0 && <p>You haven&apos;t booked any events yet.</p>}

      <ul className="booking-list">
        {bookings.map((b) => (
          <li key={b.id} className="booking-item">
            <div>
              <Link to={`/events/${b.event_id}`}><strong>{b.event_title}</strong></Link>
              <p className="event-detail-meta">
                {formatDateTime(b.start_datetime)} &ndash; {formatDateTime(b.end_datetime)}
              </p>
              <p className="event-detail-meta">
                {b.seats_booked} seat{b.seats_booked === 1 ? '' : 's'} &middot; status:{' '}
                <span className={b.status === 'cancelled' ? 'sold-out' : ''}>{b.status}</span>
              </p>
            </div>
            {b.status === 'active' && (
              <button type="button" onClick={() => handleCancel(b.id)} disabled={cancellingId === b.id}>
                {cancellingId === b.id ? 'Cancelling...' : 'Cancel'}
              </button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
