import axios from 'axios';
import { useAuthStore } from '../store/auth.js';

// In production (Railway), VITE_API_URL is set to the backend Railway URL e.g.:
//   https://tiffin-backend.up.railway.app/api
// In local dev, it falls back to '/api' which Vite proxies to localhost:5050.
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  withCredentials: true,
});

let isRefreshing = false;
let queue = [];

function flush(error, token = null) {
  queue.forEach((p) => (error ? p.reject(error) : p.resolve(token)));
  queue = [];
}

api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (r) => r,
  async (error) => {
    const original = error.config;
    if (
      error.response?.status === 401 &&
      !original._retry &&
      !original.url?.includes('/auth/refresh') &&
      !original.url?.includes('/auth/login') &&
      !original.url?.includes('/auth/register')
    ) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => queue.push({ resolve, reject })).then((tok) => {
          original.headers.Authorization = `Bearer ${tok}`;
          original._retry = true;
          return api(original);
        });
      }
      isRefreshing = true;
      original._retry = true;
      try {
        const { data } = await api.post('/auth/refresh');
        useAuthStore.getState().setSession({ accessToken: data.accessToken, user: data.user });
        flush(null, data.accessToken);
        original.headers.Authorization = `Bearer ${data.accessToken}`;
        return api(original);
      } catch (e) {
        flush(e, null);
        useAuthStore.getState().clearSession();
        return Promise.reject(e);
      } finally {
        isRefreshing = false;
      }
    }
    return Promise.reject(error);
  },
);
