import request from './client';

export function fetchCategories() {
  return request('/categories');
}

export function createCategory(payload, token) {
  return request('/categories', { method: 'POST', body: payload, token });
}

export function updateCategory(id, payload, token) {
  return request(`/categories/${id}`, { method: 'PUT', body: payload, token });
}

export function deleteCategory(id, token) {
  return request(`/categories/${id}`, { method: 'DELETE', token });
}
