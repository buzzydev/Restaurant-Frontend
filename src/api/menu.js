import apiClient from './axios';

// Barcha kategoriya sahifalarini yuklab olish (10 tadan paginate qilingan bo'lsa ham)
export async function getAllCategories() {
  const all = [];
  let page = 1;
  let hasNext = true;

  while (hasNext && page <= 20) {
    const { data } = await apiClient.get('/api/category/', { params: { page } });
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

// Taomlar ro'yxatini olish (qidiruv, kategoriya, saralash va sahifa bilan)
export async function getDishes(params = {}) {
  const cleanParams = {};
  if (params.page) cleanParams.page = params.page;
  if (params.search) cleanParams.search = params.search;
  if (params.category) cleanParams.category = params.category;
  if (params.ordering) cleanParams.ordering = params.ordering;

  const { data } = await apiClient.get('/api/dishes/', { params: cleanParams });
  return data;
}

export async function getDishById(id) {
  const { data } = await apiClient.get(`/api/dishes/${id}/`);
  return data;
}
