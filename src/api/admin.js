import apiClient from './axios';

export async function getAdminCategories(page = 1) {
  const { data } = await apiClient.get('/api/admin/categorys/', { params: { page } });
  return data;
}

export async function createAdminCategory(payload) {
  const { data } = await apiClient.post('/api/admin/categorys/', payload);
  return data;
}

export async function getAdminImages(page = 1) {
  const { data } = await apiClient.get('/api/admin/images/', { params: { page } });
  return data;
}

// Taom qo'shish/tahrirlash modali va menyu uchun barcha yuklangan rasmlarni olish
export async function getAllAdminImages() {
  const all = [];
  let page = 1;
  let hasNext = true;

  while (hasNext && page <= 20) {
    const data = await getAdminImages(page);
    const results = Array.isArray(data) ? data : data.results || [];
    all.push(...results);
    if (!Array.isArray(data) && data.next) {
      page += 1;
    } else {
      hasNext = false;
    }
  }

  return all;
}

export async function uploadAdminImage(file) {
  const formData = new FormData();
  formData.append('image', file);
  const { data } = await apiClient.postForm('/api/admin/images/', formData);
  return data;
}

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
