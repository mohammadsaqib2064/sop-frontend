import axios from 'axios';
import BASE_URL from './config.js';

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    try {
      const userData = localStorage.getItem('sop_web_application_user');
      if (userData) {
        const parsed = JSON.parse(userData);
        const token = parsed?.data?.token;
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
      }
    } catch (_) {
      // Ignore malformed local storage values and continue the request.
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && !error.config.url.includes('/auth/login')) {
      localStorage.removeItem('sop_web_application_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
