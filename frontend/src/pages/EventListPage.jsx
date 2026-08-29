import { useEffect, useState } from 'react';
import EventCard from '../components/EventCard';
import EventFilters from '../components/EventFilters';
import { fetchEvents } from '../api/events';

export default function EventListPage() {
  const [filters, setFilters] = useState({});
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    fetchEvents(filters)
      .then((data) => setEvents(data.events))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [filters]);

  return (
    <div className="page">
      <h1>Upcoming Events</h1>
      <EventFilters filters={filters} onChange={setFilters} />

      {loading && <p>Loading events...</p>}
      {error && <p className="error-text">{error}</p>}
      {!loading && !error && events.length === 0 && <p>No events found.</p>}

      <div className="event-grid">
        {events.map((event) => (
          <EventCard key={event.id} event={event} />
        ))}
      </div>
    </div>
  );
}
