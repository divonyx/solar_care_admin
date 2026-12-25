import apiClient from '../../../config/apiClient';

export const getPlans = async (params = {}, signal) => {
    const queryParams = {
        page: params?.page || 1,
        limit: params?.limit || 10,
    };

    if (params?.search?.trim()) {
        queryParams.search = params.search.trim();
    }
    if (params?.category && params.category !== 'All') {
        queryParams.category = params.category.toLowerCase();
    }
    if (params?.status && params.status !== 'All') {
        queryParams.status = params.status.toLowerCase();
    }

    const response = await apiClient.get('/plan', {
        params: queryParams,
        signal,
    });
    return response.data;
};

export const getPlanById = async (id, signal) => {
    const response = await apiClient.get(
        `/plan/${id}`,
        { signal }
    );
    return response.data;
};

export const createPlan = async (planData) => {
    const response = await apiClient.post(
        '/plan',
        planData
    );
    return response.data;
};

export const updatePlan = async (id, planData) => {
    const response = await apiClient.put(
        `/plan/${id}`,
        planData
    );
    return response.data;
};

export const updatePlanStatus = async (id, status) => {
    const response = await apiClient.patch(
        `/plan/${id}/status`,
        {
            status: String(status).toLowerCase(),
        }
    );
    return response.data;
};

export const calculatePlanPrice = async (id, panelCount, signal) => {
    const response = await apiClient.post(
        `/plan/${id}/calculate`,
        { panel_count: Number(panelCount) },
        { signal }
    );
    return response.data;
};

export const deletePlan = async (id) => {
    const response = await apiClient.delete(
        `/plan/${id}`
    );
    return response.data;
};