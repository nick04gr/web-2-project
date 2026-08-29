import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { fetchEvents, createEvent, updateEvent, deleteEvent } from '../api/events';
import { fetchBookingsForEvent } from '../api/bookings';
import EventForm from '../components/EventForm';

function formatDateTime(iso) {
  return new Date(iso).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
}

export default function OrganizerDashboardPage() {
  const { user, token } = useAuth();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  // Bookings shown per event, fetched on demand rather than up front.
  const [bookingsByEvent, setBookingsByEvent] = useState({});
  const [expandedEventId, setExpandedEventId] = useState(null);

  function load() {
    setLoading(true);
    setError(null);
    // status: 'all' -- an organizer needs to see their cancelled/completed
    // events too, not just active ones (unlike the public event list).
    fetchEvents({ organizerId: user.id, status: 'all' })
      .then((data) => setEvents(data.events))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(load, [user.id]);

  async function handleCreate(payload) {
    await createEvent(payload, token);
    setShowCreateForm(false);
    load();
  }

  async function handleUpdate(id, payload) {
    await updateEvent(id, payload, token);
    setEditingId(null);
    load();
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this event? This cannot be undone.')) return;
    setDeletingId(id);
    setError(null);
    try {
      await deleteEvent(id, token);
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setDeletingId(null);
    }
  }

  async function toggleBookings(eventId) {
    if (expandedEventId === eventId) {
      setExpandedEventId(null);
      return;
    }
    setExpandedEventId(eventId);
    if (!bookingsByEvent[eventId]) {
      try {
        const data = await fetchBookingsForEvent(eventId, token);
        setBookingsByEvent((prev) => ({ ...prev, [eventId]: data.bookings }));
      } catch (err) {
        setError(err.message);
      }
    }
  }

  if (loading) return <p className="page">Loading...</p>;

  return (
    <div className="page">
      <h1>My Events</h1>
      {error && <p className="error-text">{error}</p>}

      {!showCreateForm ? (
        <button type="button" onClick={() => setShowCreateForm(true)}>
          + Create Event
        </button>
      ) : (
        <div className="dashboard-form-panel">
          <h2>New Event</h2>
          <EventForm
            onSubmit={handleCreate}
            onCancel={() => setShowCreateForm(false)}
            submitLabel="Create Event"
          />
        </div>
      )}

      {events.length === 0 && <p>You haven&apos;t created any events yet.</p>}

      <ul className="booking-list">
        {events.map((event) => (
          <li key={event.id} className="booking-item dashboard-item">
            {editingId === event.id ? (
              <div className="dashboard-form-panel">
                <EventForm
                  initialEvent={event}
                  onSubmit={(payload) => handleUpdate(event.id, payload)}
                  onCancel={() => setEditingId(null)}
                  submitLabel="Save Changes"
                />
              </div>
            ) : (
              <>
                <div>
                  <strong>{event.title}</strong>{' '}
                  <span className={`status-badge status-${event.status}`}>{event.status}</span>
                  <p className="event-detail-meta">
                    {formatDateTime(event.start_datetime)} &ndash; {formatDateTime(event.end_datetime)}
                  </p>
                  <p className="event-detail-meta">
                    {event.seats_booked} / {event.max_seats} seats booked
                  </p>

                  {expandedEventId === event.id && (
                    <div className="dashboard-bookings">
                      {!bookingsByEvent[event.id] ? (
                        <p>Loading bookings...</p>
                      ) : bookingsByEvent[event.id].length === 0 ? (
                        <p>No bookings yet.</p>
                      ) : (
                        <ul>
                          {bookingsByEvent[event.id].map((b) => (
                            <li key={b.id}>
                              {b.user_name} ({b.user_email}) &mdash; {b.seats_booked} seat
                              {b.seats_booked === 1 ? '' : 's'}, {b.status}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}
                </div>
                <div className="dashboard-actions">
                  <button type="button" onClick={() => toggleBookings(event.id)}>
                    {expandedEventId === event.id ? 'Hide Bookings' : 'View Bookings'}
                  </button>
                  <button type="button" onClick={() => setEditingId(event.id)}>
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(event.id)}
                    disabled={deletingId === event.id}
                  >
                    {deletingId === event.id ? 'Deleting...' : 'Delete'}
                  </button>
                </div>
              </>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
