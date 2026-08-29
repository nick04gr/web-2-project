import { useEffect, useState } from 'react';
import { fetchCategories } from '../api/categories';
import { fetchVenues } from '../api/venues';

// A controlled filter bar: the parent page (EventListPage) owns the actual
// filter values and fetching logic. This component just renders the form
// and reports the chosen values back up via onChange on submit.
export default function EventFilters({ filters, onChange }) {
  const [categories, setCategories] = useState([]);
  const [venues, setVenues] = useState([]);

  useEffect(() => {
    fetchCategories().then((data) => setCategories(data.categories)).catch(() => {});
    fetchVenues().then((data) => setVenues(data.venues)).catch(() => {});
  }, []);

  function handleSubmit(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    onChange({
      keyword: formData.get('keyword') || undefined,
      categoryId: formData.get('categoryId') || undefined,
      venueId: formData.get('venueId') || undefined,
      dateFrom: formData.get('dateFrom') || undefined,
      availableOnly: formData.get('availableOnly') === 'on' ? 'true' : undefined,
    });
  }

  return (
    <form className="event-filters" onSubmit={handleSubmit}>
      <input
        type="text"
        name="keyword"
        placeholder="Search events..."
        defaultValue={filters.keyword}
        aria-label="Search events by keyword"
      />

      <select name="categoryId" defaultValue={filters.categoryId || ''} aria-label="Filter by category">
        <option value="">All categories</option>
        {categories.map((c) => (
          <option key={c.id} value={c.id}>{c.name}</option>
        ))}
      </select>

      <select name="venueId" defaultValue={filters.venueId || ''} aria-label="Filter by venue">
        <option value="">All venues</option>
        {venues.map((v) => (
          <option key={v.id} value={v.id}>{v.name}</option>
        ))}
      </select>

      <input
        type="date"
        name="dateFrom"
        defaultValue={filters.dateFrom}
        aria-label="Filter by earliest start date"
      />

      <label className="checkbox-label">
        <input
          type="checkbox"
          name="availableOnly"
          defaultChecked={filters.availableOnly === 'true'}
        />
        Available only
      </label>

      <button type="submit">Search</button>
    </form>
  );
}
