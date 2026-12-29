import apiClient from '../../../config/apiClient';

export const getSettingsGroup = async (group, signal) => {
  const response = await apiClient.get(
    `/settings/${group}`, {
    signal
  });
  return response.data;
};

export const updateSettingsGroup = async (group, payload) => {
  const response = await apiClient.put(
    `/settings/${group}`,
    payload
  );
  return response.data;
};