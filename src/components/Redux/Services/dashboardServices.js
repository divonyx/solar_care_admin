import apiClient from '../../../config/apiClient';

export const getDashboard = async (params = {}, signal) => {
  const queryParams = {};

  if (params?.from_date) queryParams.from_date = params.from_date;
  if (params?.to_date) queryParams.to_date = params.to_date;
  if (params?.category && params.category !== 'all' && params.category !== 'All') {
    queryParams.category = params.category.toLowerCase();
  }
  if (params?.service_zone && params.service_zone !== 'all' && params.service_zone !== 'All') {
    queryParams.service_zone = params.service_zone;
  }
  if (
    params?.subscription_status &&
    params.subscription_status !== 'all' &&
    params.subscription_status !== 'All'
  ) {
    queryParams.subscription_status = params.subscription_status.toLowerCase();
  }
  if (params?.technician_id) {
    queryParams.technician_id = params.technician_id;
  }

  const response = await apiClient.get('/dashboard', {
    params: queryParams,
    signal,
  });
  return response.data;
};