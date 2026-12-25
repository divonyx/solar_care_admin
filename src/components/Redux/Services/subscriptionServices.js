import apiClient from '../../../config/apiClient';

export const getSubscriptions = async (params = {}, signal) => {
    const queryParams = {
        page: params?.page || 1,
        limit: params?.limit || 10,
    };

    if (params?.search?.trim()) {
        queryParams.search = params.search.trim();
    }
    if (params?.status && params.status !== 'All') {
        queryParams.status = params.status;
    }
    if (params?.payment_status && params.payment_status !== 'All') {
        queryParams.payment_status = params.payment_status;
    }
    if (params?.category && params.category !== 'All') {
        queryParams.category = params.category.toLowerCase();
    }

    const response = await apiClient.get('/subscription', {
        params: queryParams,
        signal,
    });
    return response.data;
};

export const getSubscriptionById = async (id, signal) => {
    const response = await apiClient.get(
        `/subscription/${id}`,
        { signal }
    );
    return response.data;
};

export const updateSubscriptionStatus = async (id, payload) => {
    const response = await apiClient.patch(
        `/subscription/${id}/status`,
        payload
    );
    return response.data;
};

export const deleteSubscription = async (id) => {
    const response = await apiClient.delete(
        `/subscription/${id}`
    );
    return response.data;
};