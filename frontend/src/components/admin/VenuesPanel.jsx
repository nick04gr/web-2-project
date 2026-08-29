import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { fetchVenues, createVenue, updateVenue, deleteVenue } from '../../api/venues';

export default function VenuesPanel() {
  const { token } = useAuth();
  const [venues, setVenues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [busyId, setBusyId] = useState(null);

  function load() {
    setLoading(true);
    setError(null);
    fetchVenues()
      .then((data) => setVenues(data.venues))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

  function readForm(formData) {
    return {
      name: formData.get('name'),
      address: formData.get('address') || undefined,
      city: formData.get('city') || undefined,
      capacity: formData.get('capacity') ? Number(formData.get('capacity')) : undefined,
    };
  }

  async function handleCreate(e) {
    e.preventDefault();
    setError(null);
    try {
      await createVenue(readForm(new FormData(e.target)), token);
      e.target.reset();
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleUpdate(id, e) {
    e.preventDefault();
    setError(null);
    setBusyId(id);
    try {
      await updateVenue(id, readForm(new FormData(e.target)), token);
      setEditingId(null);
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this venue?')) return;
    setBusyId(id);
    setError(null);
    try {
      await deleteVenue(id, token);
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  if (loading) return <p>Loading venues...</p>;

  return (
    <div>
      {error && <p className="error-text">{error}</p>}

      <form onSubmit={handleCreate} className="inline-form">
        <input type="text" name="name" placeholder="New venue name" required />
        <input type="text" name="city" placeholder="City" />
        <input type="text" name="address" placeholder="Address" />
        <input type="number" name="capacity" placeholder="Capacity" min={1} />
        <button type="submit">Add</button>
      </form>

      <ul className="booking-list">
        {venues.map((v) => (
          <li key={v.id} className="booking-item">
            {editingId === v.id ? (
              <form onSubmit={(e) => handleUpdate(v.id, e)} className="inline-form">
                <input type="text" name="name" defaultValue={v.name} required />
                <input type="text" name="city" defaultValue={v.city || ''} />
                <input type="text" name="address" defaultValue={v.address || ''} />
                <input type="number" name="capacity" defaultValue={v.capacity || ''} min={1} />
                <button type="submit" disabled={busyId === v.id}>Save</button>
                <button type="button" className="secondary-button" onClick={() => setEditingId(null)}>
                  Cancel
                </button>
              </form>
            ) : (
              <>
                <div>
                  <strong>{v.name}</strong>
                  <p className="event-detail-meta">
                    {[v.address, v.city].filter(Boolean).join(', ') || 'No address set'}
                    {v.capacity ? ` · capacity ${v.capacity}` : ''}
                  </p>
                </div>
                <div className="dashboard-actions">
                  <button type="button" onClick={() => setEditingId(v.id)}>Edit</button>
                  <button type="button" onClick={() => handleDelete(v.id)} disabled={busyId === v.id}>
                    Delete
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
