import apiClient from '../../../config/apiClient';

export const getNotifications = async (params = {}, signal) => {
  const queryParams = {
    page: params?.page || 1,
    limit: params?.limit || 10,
    channel: params?.channel && params.channel !== 'All' ? params.channel.toLowerCase() : 'all',
    type: params?.type && params.type !== 'All' ? params.type : 'all',
    status: params?.status && params.status !== 'All' ? params.status.toLowerCase() : 'all',
    search: params?.search?.trim() || '',
  };

  const response = await apiClient.get(
    '/notifications', {
    params: queryParams,
    signal,
  });
  return response.data;
};

export const getNotificationById = async (id, signal) => {
  const response = await apiClient.get(
    `/notifications/${id}`, {
    signal
  });
  return response.data;
};

export const sendNotification = async (payload) => {
  const response = await apiClient.post(
    '/notifications/send',
    payload
  );
  return response.data;
};

export const deleteNotification = async (id) => {
  const response = await apiClient.delete(
    `/notifications/${id}`
  );
  return response.data;
};