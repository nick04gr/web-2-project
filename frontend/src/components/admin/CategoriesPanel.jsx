import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { fetchCategories, createCategory, updateCategory, deleteCategory } from '../../api/categories';

export default function CategoriesPanel() {
  const { token } = useAuth();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [busyId, setBusyId] = useState(null);

  function load() {
    setLoading(true);
    setError(null);
    fetchCategories()
      .then((data) => setCategories(data.categories))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

  async function handleCreate(e) {
    e.preventDefault();
    setError(null);
    const formData = new FormData(e.target);
    try {
      await createCategory(
        { name: formData.get('name'), description: formData.get('description') || undefined },
        token
      );
      e.target.reset();
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleUpdate(id, e) {
    e.preventDefault();
    setError(null);
    const formData = new FormData(e.target);
    setBusyId(id);
    try {
      await updateCategory(
        id,
        { name: formData.get('name'), description: formData.get('description') || undefined },
        token
      );
      setEditingId(null);
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this category?')) return;
    setBusyId(id);
    setError(null);
    try {
      await deleteCategory(id, token);
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  if (loading) return <p>Loading categories...</p>;

  return (
    <div>
      {error && <p className="error-text">{error}</p>}

      <form onSubmit={handleCreate} className="inline-form">
        <input type="text" name="name" placeholder="New category name" required />
        <input type="text" name="description" placeholder="Description (optional)" />
        <button type="submit">Add</button>
      </form>

      <ul className="booking-list">
        {categories.map((c) => (
          <li key={c.id} className="booking-item">
            {editingId === c.id ? (
              <form onSubmit={(e) => handleUpdate(c.id, e)} className="inline-form">
                <input type="text" name="name" defaultValue={c.name} required />
                <input type="text" name="description" defaultValue={c.description || ''} />
                <button type="submit" disabled={busyId === c.id}>Save</button>
                <button type="button" className="secondary-button" onClick={() => setEditingId(null)}>
                  Cancel
                </button>
              </form>
            ) : (
              <>
                <div>
                  <strong>{c.name}</strong>
                  {c.description && <p className="event-detail-meta">{c.description}</p>}
                </div>
                <div className="dashboard-actions">
                  <button type="button" onClick={() => setEditingId(c.id)}>Edit</button>
                  <button type="button" onClick={() => handleDelete(c.id)} disabled={busyId === c.id}>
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
