import api from './axios.js';

// Submit approval for SOP
export const approveSOP = async (sopId, status, comment = '') => {
  try {
    const response = await api.post(`/approvals/${sopId}`, { status, comment });
    return response.data;
  } catch (error) {
    console.error('Approve SOP error:', error);
    throw error.response?.data || { success: false, message: 'Failed to submit approval' };
  }
};

// Get approvals for a SOP
export const getApprovals = async (sopId) => {
  try {
    const response = await api.get(`/approvals/${sopId}`);
    return response.data;
  } catch (error) {
    console.error('Get approvals error:', error);
    throw error.response?.data || { success: false, message: 'Failed to fetch approvals' };
  }
};
