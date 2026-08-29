import request from './client';

// Turns a filters object into a query string, skipping any empty values
// so we never send e.g. "?categoryId=" to the backend.
function toQueryString(filters = {}) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      params.set(key, value);
    }
  });
  const qs = params.toString();
  return qs ? `?${qs}` : '';
}

export function fetchEvents(filters) {
  return request(`/events${toQueryString(filters)}`);
}

export function fetchEvent(id) {
  return request(`/events/${id}`);
}

export function createEvent(payload, token) {
  return request('/events', { method: 'POST', body: payload, token });
}

export function updateEvent(id, payload, token) {
  return request(`/events/${id}`, { method: 'PUT', body: payload, token });
}

export function deleteEvent(id, token) {
  return request(`/events/${id}`, { method: 'DELETE', token });
}
