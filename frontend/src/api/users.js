import request from './client';

export function fetchUsers(token) {
  return request('/users', { token });
}

export function updateUserRole(id, role, token) {
  return request(`/users/${id}/role`, { method: 'PUT', body: { role }, token });
}

export function deleteUser(id, token) {
  return request(`/users/${id}`, { method: 'DELETE', token });
}
