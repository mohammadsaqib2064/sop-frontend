import api from './axios.js';

// Get all SOPs
export const getAllSOPs = async (params = {}) => {
  try {
    const response = await api.get('/sops', { params });
    return response.data;
  } catch (error) {
    console.error('Get SOPs error:', error);
    throw error.response?.data || { success: false, message: 'Failed to fetch SOPs' };
  }
};

// Get SOP by ID
export const getSOPById = async (id) => {
  try {
    const response = await api.get(`/sops/${id}`);
    return response.data;
  } catch (error) {
    console.error('Get SOP by ID error:', error);
    throw error.response?.data || { success: false, message: 'Failed to fetch SOP' };
  }
};

// Create SOP
export const createSOP = async (sopData) => {
  try {
    const response = await api.post('/sops', sopData);
    return response.data;
  } catch (error) {
    console.error('Create SOP error:', error);
    throw error.response?.data || { success: false, message: 'Failed to create SOP' };
  }
};

// Update SOP
export const updateSOP = async (id, sopData) => {
  try {
    const response = await api.patch(`/sops/${id}`, sopData);
    return response.data;
  } catch (error) {
    console.error('Update SOP error:', error);
    throw error.response?.data || { success: false, message: 'Failed to update SOP' };
  }
};

// Delete SOP
export const deleteSOP = async (id) => {
  try {
    const response = await api.delete(`/sops/${id}`);
    return response.data;
  } catch (error) {
    console.error('Delete SOP error:', error);
    throw error.response?.data || { success: false, message: 'Failed to delete SOP' };
  }
};
