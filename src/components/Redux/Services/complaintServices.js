import apiClient from '../../../config/apiClient';

export const getComplaints = async (params = {}, signal) => {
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
    if (params?.priority && params.priority !== 'All') {
        queryParams.priority = params.priority;
    }
    if (params?.category && params.category !== 'All') {
        queryParams.category = params.category;
    }

    const response = await apiClient.get('/complaint', {
        params: queryParams,
        signal,
    });
    return response.data;
};

export const getComplaintById = async (id, signal) => {
    const response = await apiClient.get(
        `/complaint/${id}`,
        { signal }
    );
    return response.data;
};

export const updateComplaint = async (id, payload) => {
    const response = await apiClient.patch(
        `/complaint/${id}`,
        payload
    );
    return response.data;
};

export const deleteComplaint = async (id) => {
    const response = await apiClient.delete(
        `/complaint/${id}`
    );
    return response.data;
};