import axios from 'axios';

// Backend manzili faqat shu faylda .env dan o'qiladi (dev rejimida CORS muammosiz ishlashi uchun Vite proxy orqali)
export const API_ORIGIN = (
  import.meta.env.VITE_API_URL || 'https://restaurant-drf.up.railway.app'
).replace(/\/+$/, '');
const BASE_URL = import.meta.env.DEV ? '' : API_ORIGIN;

const ACCESS_KEY = 'lazzat_access_token';
const REFRESH_KEY = 'lazzat_refresh_token';

export function getAccessToken() {
  return localStorage.getItem(ACCESS_KEY);
}

export function getRefreshToken() {
  return localStorage.getItem(REFRESH_KEY);
}

export function setTokens(access, refresh) {
  if (access) localStorage.setItem(ACCESS_KEY, access);
  if (refresh) localStorage.setItem(REFRESH_KEY, refresh);
}

export function clearTokens() {
  localStorage.removeItem(ACCESS_KEY);
  localStorage.removeItem(REFRESH_KEY);
}

const apiClient = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Har bir so'rovga access tokenni qo'shish
apiClient.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// 401 xatosida tokenni bir marta yangilash va parallel so'rovlarni navbatga qo'yish
let isRefreshing = false;
let failedQueue = [];

function processQueue(error, token = null) {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
}

const AUTH_SKIP_PATHS = [
  '/api/login/',
  '/api/register/',
  '/api/verify/',
  '/api/refresh/',
  '/api/resend-otp/',
];

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;
    const reqUrl = originalRequest?.url || '';

    const shouldSkipRefresh =
      !originalRequest ||
      originalRequest._retry ||
      AUTH_SKIP_PATHS.some((path) => reqUrl.includes(path));

    if (status === 401 && !shouldSkipRefresh) {
      const refresh = getRefreshToken();

      if (!refresh) {
        clearTokens();
        if (!['/login', '/register', '/verify'].includes(window.location.pathname)) {
          window.location.assign('/login');
        }
        return Promise.reject(error);
      }

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((newAccess) => {
          originalRequest.headers.Authorization = `Bearer ${newAccess}`;
          return apiClient(originalRequest);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        // Oddiy axios bilan chaqiramiz (cheksiz loop bo'lmasligi uchun)
        const { data } = await axios.post(`${BASE_URL}/api/refresh/`, {
          refresh,
        });

        // Ikkala tokenni ham saqlaymiz (backend refresh tokenni yangilaydi)
        setTokens(data.access, data.refresh || refresh);
        processQueue(null, data.access);

        originalRequest.headers.Authorization = `Bearer ${data.access}`;
        return apiClient(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        clearTokens();
        if (!['/login', '/register', '/verify'].includes(window.location.pathname)) {
          window.location.assign('/login');
        }
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export default apiClient;
