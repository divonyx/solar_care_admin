import apiClient from '../../../config/apiClient';

export const getAddresses = async (params = {}, signal) => {
    const queryParams = {
        page: params?.page || 1,
        limit: params?.limit || 10,
    };

    if (params?.search?.trim()) {
        queryParams.search = params.search.trim();
    }
    if (params?.city && params.city !== 'All') {
        queryParams.city = params.city;
    }
    if (params?.status && params.status !== 'All') {
        queryParams.status = params.status.toLowerCase();
    }
    if (params?.category && params.category !== 'All') {
        queryParams.category = params.category.toLowerCase();
    }

    const response = await apiClient.get('/addresse', {
        params: queryParams,
        signal,
    });
    return response.data;
};