import apiClient from '../../../config/apiClient';

export const getFaqs = async (params = {}, signal) => {
  const queryParams = {
    page: params?.page || 1,
    limit: params?.limit || 20,
  };

  if (params?.search?.trim()) {
    queryParams.search = params.search.trim();
  }
  if (params?.is_active !== undefined && params?.is_active !== 'all') {
    queryParams.is_active = Boolean(params.is_active);
  }

  const response = await apiClient.get(
    '/support/faqs', {
    params: queryParams,
    signal,
  });
  return response.data;
};

export const getFaqById = async (id, signal) => {
  const response = await apiClient.get(
    `/support/faqs/${id}`, {
    signal
  });
  return response.data;
};

export const createFaq = async (payload) => {
  const response = await apiClient.post(
    '/support/faqs', {
    question: payload.question,
    answer: payload.answer,
    is_active: Boolean(payload.is_active),
  });
  return response.data;
};

export const updateFaq = async (id, payload) => {
  const response = await apiClient.put(
    `/support/faqs/${id}`, {
    question: payload.question,
    answer: payload.answer,
    is_active: Boolean(payload.is_active),
  });
  return response.data;
};

export const updateFaqStatus = async (id, is_active) => {
  const response = await apiClient.patch(
    `/support/faqs/${id}/status`, {
    is_active: Boolean(is_active),
  });
  return response.data;
};

export const deleteFaq = async (id) => {
  const response = await apiClient.delete(
    `/support/faqs/${id}`
  );
  return response.data;
};