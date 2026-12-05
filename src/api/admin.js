import apiClient from './axios';

export async function getAdminDishes(page = 1) {
  const { data } = await apiClient.get('/api/admin/dishes/', { params: { page } });
  return data;
}

export async function createAdminDish(payload) {
  const { data } = await apiClient.post('/api/admin/dishes/', payload);
  return data;
}

export async function updateAdminDish(id, payload) {
  const { data } = await apiClient.patch(`/api/admin/dishes/${id}/`, payload);
  return data;
}

export async function deleteAdminDish(id) {
  await apiClient.delete(`/api/admin/dishes/${id}/`);
}

export async function getAdminOrders(params = {}) {
  const cleanParams = {};
  if (params.page) cleanParams.page = params.page;
  if (params.status) cleanParams.status = params.status;
  if (params.email) cleanParams.email = params.email;

  const { data } = await apiClient.get('/api/admin/orders/', { params: cleanParams });
  return data;
}

export async function updateAdminOrderStatus(id, status) {
  const { data } = await apiClient.put(`/api/admin/orders/${id}/status/`, { status });
  return data;
}
