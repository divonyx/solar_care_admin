import apiClient from '../../../config/apiClient';

export const getReportsOverview = async (params = {}, signal) => {
  const queryParams = {};
  if (params?.from_date) queryParams.from_date = params.from_date;
  if (params?.to_date) queryParams.to_date = params.to_date;

  const response = await apiClient.get('/reports/overview', {
    params: queryParams,
    signal,
  });
  return response.data;
};