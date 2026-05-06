import api from './axios.js';

// Login user
export const login = async (name, password) => {
  try {
    console.log('Login API call:', { name, url: api.defaults.baseURL + '/auth/login' });
    const response = await api.post('/auth/login', { name, password });
    console.log('Login success:', response.data);
    return response.data;
  } catch (error) {
    console.error('Login error:', error.message);
    console.error('Error response:', error.response?.data);
    console.error('Error status:', error.response?.status);
    throw error.response?.data || { success: false, message: 'Login failed' };
  }
};

// Register user
export const register = async (userData) => {
  try {
    const response = await api.post('/auth/register', userData);
    return response.data;
  } catch (error) {
    console.error('Register error:', error);
    throw error.response?.data || { success: false, message: 'Registration failed' };
  }
};
