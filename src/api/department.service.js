import api from './axios.js';

// Get all departments
export const getAllDepartments = async () => {
  try {
    const response = await api.get('/departments');
    return response.data;
  } catch (error) {
    console.error('Get departments error:', error);
    throw error.response?.data || { success: false, message: 'Failed to fetch departments' };
  }
};
