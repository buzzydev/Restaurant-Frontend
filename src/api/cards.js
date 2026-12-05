import apiClient from './axios';

export async function getCards(page = 1) {
  const { data } = await apiClient.get('/api/cards/', { params: { page } });
  return data;
}

// To'lov oynasi uchun barcha kartalarni yuklash
export async function getAllCards() {
  const all = [];
  let page = 1;
  let hasNext = true;

  while (hasNext && page <= 10) {
    const data = await getCards(page);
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

export async function createCard(number) {
  const { data } = await apiClient.post('/api/cards/', { number });
  return data;
}

export async function topupCard(id, amount) {
  const { data } = await apiClient.post(`/api/cards/${id}/topup/`, { amount });
  return data;
}
