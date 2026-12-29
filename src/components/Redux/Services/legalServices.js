import apiClient from '../../../config/apiClient';

export const getLegalPages = async (signal) => {
  const response = await apiClient.get(
    '/legal', {
    signal
  });
  return response.data;
};

export const saveLegalPage = async (slug, payload) => {
  const response = await apiClient.put(
    `/legal/${slug}`, {
    title: payload.title,
    version: payload.version,
    is_active: Boolean(payload.is_active),
    content_html: payload.content_html,
  });
  return response.data;
};