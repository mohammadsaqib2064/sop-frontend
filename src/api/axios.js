import axios from 'axios';
import BASE_URL from './config.js';

// Create axios instance
const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - Attach JWT token from localStorage
api.interceptors.request.use(
  (config) => {
    try {
      const userData = localStorage.getItem('sop_web_application_user');
      console.log('Axios interceptor - User data from localStorage:', userData);
      
      if (userData) {
        const parsed = JSON.parse(userData);
        // The token is in parsed.data.token based on the AuthContext structure
        const token = parsed?.data?.token;
        console.log('Axios interceptor - Token:', token ? 'Found' : 'Not found');
        
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
          console.log('Axios interceptor - Authorization header set');
        }
      }
    } catch (error) {
      console.error('Error setting auth header:', error);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - Handle 401 errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Only redirect on 401 if it's not a login endpoint (login failures should not redirect)
    if (error.response?.status === 401 && !error.config.url.includes('/auth/login')) {
      // Clear localStorage and redirect to login
      localStorage.removeItem('sop_web_application_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
