import apiClient from '../../../config/apiClient';

export const getInvoices = async (params = {}, signal) => {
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

  const response = await apiClient.get('/invoices', {
    params: queryParams,
    signal,
  });
  return response.data;
};

export const getInvoiceById = async (id, signal) => {
  const response = await apiClient.get(
    `/invoices/${id}`, {
    signal
  });
  return response.data;
};