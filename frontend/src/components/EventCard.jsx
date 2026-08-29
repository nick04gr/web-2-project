import { Link } from 'react-router-dom';

function formatDateTime(iso) {
  return new Date(iso).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
}

export default function EventCard({ event }) {
  return (
    <Link to={`/events/${event.id}`} className="event-card">
      {event.image_url && (
        <img src={event.image_url} alt={event.title} className="event-card-image" />
      )}
      <div className="event-card-body">
        <h3>{event.title}</h3>
        {event.short_description && <p className="event-card-desc">{event.short_description}</p>}
        <ul className="event-card-meta">
          <li>{formatDateTime(event.start_datetime)}</li>
          {event.venue_name && (
            <li>{event.venue_name}{event.venue_city ? `, ${event.venue_city}` : ''}</li>
          )}
          {event.category_name && <li>{event.category_name}</li>}
          <li className={event.seats_remaining === 0 ? 'sold-out' : ''}>
            {event.seats_remaining === 0
              ? 'Sold out'
              : `${event.seats_remaining} seat${event.seats_remaining === 1 ? '' : 's'} left`}
          </li>
        </ul>
      </div>
    </Link>
  );
}
