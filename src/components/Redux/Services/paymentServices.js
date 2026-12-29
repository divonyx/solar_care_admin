import apiClient from '../../../config/apiClient';

export const getPayments = async (params = {}, signal) => {
  const queryParams = {
    page: params?.page || 1,
    limit: params?.limit || 20,
  };

  if (params?.search?.trim()) {
    queryParams.search = params.search.trim();
  }
  if (params?.status && params.status !== 'All' && params.status !== 'all') {
    queryParams.status = params.status.toLowerCase();
  }
  if (
    params?.reconciliation_status &&
    params.reconciliation_status !== 'All' &&
    params.reconciliation_status !== 'all'
  ) {
    queryParams.reconciliation_status = params.reconciliation_status.toLowerCase();
  }
  if (params?.payment_method && params.payment_method !== 'All' && params.payment_method !== 'all') {
    queryParams.payment_method = params.payment_method.toLowerCase();
  }

  const response = await apiClient.get('/payments', {
    params: queryParams,
    signal,
  });
  return response.data;
};

export const getPaymentById = async (id, signal) => {
  const response = await apiClient.get(
    `/payments/${id}`, {
    signal
  });
  return response.data;
};

export const reconcilePayment = async (id, payload) => {
  const response = await apiClient.patch(
    `/payments/${id}/reconcile`,
    payload
  );
  return response.data;
};

export const refundPayment = async (id, payload) => {
  const response = await apiClient.post(
    `/payments/${id}/refund`,
    payload
  );
  return response.data;
};