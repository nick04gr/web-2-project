import { useEffect, useState } from 'react';
import { fetchCategories } from '../api/categories';
import { fetchVenues } from '../api/venues';

// <input type="datetime-local"> needs "YYYY-MM-DDTHH:mm" in local time;
// the API gives back ISO strings, so this bridges the two for editing.
function toDatetimeLocal(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

// Shared create/edit form. Pass `initialEvent` to pre-fill for editing --
// the status field only appears then, since a new event always starts
// 'active' (the backend's own default).
export default function EventForm({ initialEvent, onSubmit, onCancel, submitLabel }) {
  const [categories, setCategories] = useState([]);
  const [venues, setVenues] = useState([]);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchCategories().then((data) => setCategories(data.categories)).catch(() => {});
    fetchVenues().then((data) => setVenues(data.venues)).catch(() => {});
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    const formData = new FormData(e.target);
    const payload = {
      title: formData.get('title'),
      shortDescription: formData.get('shortDescription') || undefined,
      description: formData.get('description') || undefined,
      categoryId: formData.get('categoryId') ? Number(formData.get('categoryId')) : undefined,
      venueId: formData.get('venueId') ? Number(formData.get('venueId')) : undefined,
      startDatetime: formData.get('startDatetime'),
      endDatetime: formData.get('endDatetime'),
      maxSeats: Number(formData.get('maxSeats')),
      imageUrl: formData.get('imageUrl') || undefined,
    };
    if (initialEvent) {
      payload.status = formData.get('status');
    }

    setSubmitting(true);
    try {
      await onSubmit(payload);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="event-form">
      <label>
        Title
        <input type="text" name="title" required defaultValue={initialEvent?.title} />
      </label>
      <label>
        Short description
        <input type="text" name="shortDescription" defaultValue={initialEvent?.short_description || ''} />
      </label>
      <label>
        Full description
        <textarea name="description" rows={3} defaultValue={initialEvent?.description || ''} />
      </label>
      <div className="event-form-row">
        <label>
          Category
          <select name="categoryId" defaultValue={initialEvent?.category_id || ''}>
            <option value="">None</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </label>
        <label>
          Venue
          <select name="venueId" defaultValue={initialEvent?.venue_id || ''}>
            <option value="">None</option>
            {venues.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}
          </select>
        </label>
      </div>
      <div className="event-form-row">
        <label>
          Start
          <input
            type="datetime-local"
            name="startDatetime"
            required
            defaultValue={toDatetimeLocal(initialEvent?.start_datetime)}
          />
        </label>
        <label>
          End
          <input
            type="datetime-local"
            name="endDatetime"
            required
            defaultValue={toDatetimeLocal(initialEvent?.end_datetime)}
          />
        </label>
      </div>
      <div className="event-form-row">
        <label>
          Max seats
          <input type="number" name="maxSeats" min={1} required defaultValue={initialEvent?.max_seats || 1} />
        </label>
        {initialEvent && (
          <label>
            Status
            <select name="status" defaultValue={initialEvent.status}>
              <option value="active">Active</option>
              <option value="cancelled">Cancelled</option>
              <option value="completed">Completed</option>
            </select>
          </label>
        )}
      </div>
      <label>
        Image URL
        <input type="text" name="imageUrl" defaultValue={initialEvent?.image_url || ''} />
      </label>

      {error && <p className="error-text">{error}</p>}

      <div className="event-form-actions">
        <button type="submit" disabled={submitting}>
          {submitting ? 'Saving...' : submitLabel || 'Save'}
        </button>
        {onCancel && (
          <button type="button" className="secondary-button" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
