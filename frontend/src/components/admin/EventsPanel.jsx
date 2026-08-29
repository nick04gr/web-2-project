import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { fetchEvents, updateEvent, deleteEvent } from '../../api/events';
import EventForm from '../EventForm';

function formatDateTime(iso) {
  return new Date(iso).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
}

// Admin sees every event in the system (status: 'all'), not just their own —
// unlike OrganizerDashboardPage, which scopes to organizerId.
export default function EventsPanel() {
  const { token } = useAuth();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [busyId, setBusyId] = useState(null);

  function load() {
    setLoading(true);
    setError(null);
    fetchEvents({ status: 'all' })
      .then((data) => setEvents(data.events))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

  async function handleUpdate(id, payload) {
    await updateEvent(id, payload, token);
    setEditingId(null);
    load();
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this event? This cannot be undone.')) return;
    setBusyId(id);
    setError(null);
    try {
      await deleteEvent(id, token);
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  if (loading) return <p>Loading events...</p>;

  return (
    <div>
      {error && <p className="error-text">{error}</p>}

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
                  <Link to={`/events/${event.id}`}><strong>{event.title}</strong></Link>{' '}
                  <span className={`status-badge status-${event.status}`}>{event.status}</span>
                  <p className="event-detail-meta">
                    {formatDateTime(event.start_datetime)} &ndash; {formatDateTime(event.end_datetime)}
                  </p>
                  <p className="event-detail-meta">
                    Organizer: {event.organizer_name} ({event.organizer_email})
                  </p>
                  <p className="event-detail-meta">
                    {event.seats_booked} / {event.max_seats} seats booked
                  </p>
                </div>
                <div className="dashboard-actions">
                  <button type="button" onClick={() => setEditingId(event.id)}>Edit</button>
                  <button type="button" onClick={() => handleDelete(event.id)} disabled={busyId === event.id}>
                    {busyId === event.id ? 'Deleting...' : 'Delete'}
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
