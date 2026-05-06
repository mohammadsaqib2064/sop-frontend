import api from './axios.js';

// Get all users (Admin only)
export const getAllUsers = async () => {
  try {
    const response = await api.get('/users');
    return response.data;
  } catch (error) {
    console.error('Get users error:', error);
    throw error.response?.data || { success: false, message: 'Failed to fetch users' };
  }
};

// Approve user (Admin only)
export const approveUser = async (id) => {
  try {
    const response = await api.patch(`/users/${id}/approve`);
    return response.data;
  } catch (error) {
    console.error('Approve user error:', error);
    throw error.response?.data || { success: false, message: 'Failed to approve user' };
  }
};

// Delete user (Admin only)
export const deleteUser = async (id) => {
  try {
    const response = await api.delete(`/users/${id}`);
    return response.data;
  } catch (error) {
    console.error('Delete user error:', error);
    throw error.response?.data || { success: false, message: 'Failed to delete user' };
  }
};
