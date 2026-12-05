import apiClient from './axios';

export async function registerUser(payload) {
  const { data } = await apiClient.post('/api/register/', payload);
  return data;
}

export async function verifyOtp(payload) {
  const { data } = await apiClient.post('/api/verify/', payload);
  return data;
}

export async function resendOtp(email) {
  const { data } = await apiClient.post('/api/resend-otp/', { email });
  return data;
}

export async function loginUser(payload) {
  const { data } = await apiClient.post('/api/login/', payload);
  return data;
}

export async function getMe() {
  const { data } = await apiClient.get('/api/me/');
  return data;
}

export async function updateMe(payload) {
  const { data } = await apiClient.patch('/api/me/', payload);
  return data;
}
