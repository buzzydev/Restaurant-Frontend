import apiClient from './axios';

export async function getOrders(params = {}) {
  const cleanParams = {};
  if (params.page) cleanParams.page = params.page;
  if (params.status) cleanParams.status = params.status;

  const { data } = await apiClient.get('/api/orders/', { params: cleanParams });
  return data;
}

export async function createOrder(items) {
  const { data } = await apiClient.post('/api/orders/', { items });
  return data;
}

export async function getOrderDetail(id) {
  const { data } = await apiClient.get(`/api/orders/${id}/`);
  return data;
}

export async function cancelOrder(id) {
  const { data } = await apiClient.post(`/api/orders/${id}/cancel/`);
  return data;
}

export async function payOrder(id, cardId) {
  const { data } = await apiClient.post(`/api/orders/${id}/pay/`, { card_id: cardId });
  return data;
}
