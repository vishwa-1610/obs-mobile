import apiClient from './client';

/**
 * 1. Verify the candidate's email token
 * Used on the Welcome Screen to grant access.
 */
export const verifyCandidateToken = async (token, companyCode) => {
  try {
    const response = await apiClient.post('verify-token/', { 
      token: token,
      company_code: companyCode 
    });
    return response.data; 
  } catch (error) {
    throw new Error(error.response?.data?.detail || "Invalid access code.");
  }
};

/**
 * 2. Fetch the list of pending forms for the dashboard
 * Used to populate the task list on the Dashboard.
 */
export const getPendingForms = async (token) => {
  try {
    const response = await apiClient.get(`pending-forms/`, {
      params: { token: token }
    });
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.error || "Could not load your pending tasks.");
  }
};

/**
 * 3. Submit a specific state tax form
 */
export const submitStateTaxForm = async (token, stateCode, formData) => {
  try {
    const payload = {
      ...formData,
      token: token,
      state: stateCode, 
    };

    const response = await apiClient.post(`confirm-onboarding/`, payload);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.error || "Failed to submit document. Please try again.");
  }
};