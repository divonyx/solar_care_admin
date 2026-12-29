import apiClient from '../../../config/apiClient';

export const getSupportInfo = async (signal) => {
  const response = await apiClient.get('/support', { signal });
  return response.data;
};

export const updateSupportInfo = async (payload) => {
  const response = await apiClient.put('/support', {
    support_hours: payload.support_hours,
    helpline: payload.helpline,
    support_email: payload.support_email,
  });
  return response.data;
};
