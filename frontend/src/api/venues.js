import request from './client';

export function fetchVenues() {
  return request('/venues');
}

export function createVenue(payload, token) {
  return request('/venues', { method: 'POST', body: payload, token });
}

export function updateVenue(id, payload, token) {
  return request(`/venues/${id}`, { method: 'PUT', body: payload, token });
}

export function deleteVenue(id, token) {
  return request(`/venues/${id}`, { method: 'DELETE', token });
}
