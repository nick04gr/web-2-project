import request from './client';

export function createBooking({ eventId, seatsBooked }, token) {
  return request('/bookings', { method: 'POST', body: { eventId, seatsBooked }, token });
}

export function fetchMyBookings(token) {
  return request('/bookings/me', { token });
}

export function fetchBookingsForEvent(eventId, token) {
  return request(`/bookings/event/${eventId}`, { token });
}

export function fetchAllBookings(token) {
  return request('/bookings', { token });
}

export function cancelBooking(id, token) {
  return request(`/bookings/${id}`, { method: 'DELETE', token });
}
