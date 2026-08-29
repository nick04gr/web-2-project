import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { fetchEvent } from '../api/events';
import { createBooking } from '../api/bookings';
import { useAuth } from '../context/AuthContext';

function formatDateTime(iso) {
  return new Date(iso).toLocaleString(undefined, { dateStyle: 'full', timeStyle: 'short' });
}

export default function EventDetailPage() {
  const { id } = useParams();
  const { user, token } = useAuth();
  const [event, setEvent] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  const [seats, setSeats] = useState(1);
  const [booking, setBooking] = useState(false);
  const [bookingError, setBookingError] = useState(null);
  const [bookingSuccess, setBookingSuccess] = useState(null);

  function loadEvent() {
    setLoading(true);
    setError(null);
    return fetchEvent(id)
      .then((data) => setEvent(data.event))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    loadEvent();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function handleBook(e) {
    e.preventDefault();
    setBookingError(null);
    setBookingSuccess(null);
    setBooking(true);
    try {
      const data = await createBooking({ eventId: Number(id), seatsBooked: seats }, token);
      setBookingSuccess(`Booked ${data.booking.seats_booked} seat${data.booking.seats_booked === 1 ? '' : 's'}!`);
      setSeats(1);
      await loadEvent(); // refresh seats_remaining now that a booking was made
    } catch (err) {
      // The atomic capacity check on the backend is the real safety net here —
      // this error is just whatever it reports back (full, inactive, etc.).
      setBookingError(err.message);
    } finally {
      setBooking(false);
    }
  }

  if (loading) return <p className="page">Loading...</p>;
  if (error) return <p className="page error-text">{error}</p>;
  if (!event) return null;

  const isSoldOut = event.seats_remaining === 0;
  const isBookable = user && event.status === 'active' && !isSoldOut;

  return (
    <div className="page event-detail">
      {event.image_url && (
        <img src={event.image_url} alt={event.title} className="event-detail-image" />
      )}
      <h1>{event.title}</h1>
      <p className="event-detail-meta">
        {formatDateTime(event.start_datetime)} &ndash; {formatDateTime(event.end_datetime)}
      </p>
      {event.venue_name && (
        <p className="event-detail-meta">
          {event.venue_name}{event.venue_city ? `, ${event.venue_city}` : ''}
        </p>
      )}
      {event.category_name && <p className="event-detail-meta">Category: {event.category_name}</p>}
      <p className="event-detail-meta">
        {isSoldOut ? 'Sold out' : `${event.seats_remaining} of ${event.max_seats} seats available`}
      </p>

      {event.description && <p className="event-detail-description">{event.description}</p>}

      <div className="event-detail-actions">
        {!user && <p><Link to="/login">Log in</Link> to book a seat.</p>}

        {user && event.status !== 'active' && <p>This event is not open for booking.</p>}

        {user && event.status === 'active' && isSoldOut && <p>This event is sold out.</p>}

        {isBookable && (
          <form onSubmit={handleBook} className="booking-form">
            <label>
              Seats
              <input
                type="number"
                min={1}
                max={event.seats_remaining}
                value={seats}
                onChange={(e) => setSeats(Number(e.target.value))}
              />
            </label>
            <button type="submit" disabled={booking}>
              {booking ? 'Booking...' : 'Book now'}
            </button>
          </form>
        )}

        {bookingSuccess && <p className="success-text">{bookingSuccess}</p>}
        {bookingError && <p className="error-text">{bookingError}</p>}
      </div>
    </div>
  );
}
