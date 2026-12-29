import apiClient from '../../../config/apiClient';

export const getAuditLogs = async (params = {}, signal) => {
    const queryParams = {
        page: params?.page || 1,
        limit: params?.limit || 20,
    };

    if (params?.search?.trim()) {
        queryParams.search = params.search.trim();
    }
    if (params?.entity_type && params.entity_type !== 'All') {
        queryParams.entity_type = params.entity_type;
    }
    if (params?.actor_role && params.actor_role !== 'All') {
        queryParams.actor_role = params.actor_role;
    }
    if (params?.action && params.action !== 'All') {
        queryParams.action = params.action;
    }

    const response = await apiClient.get('/audit-log', {
        params: queryParams,
        signal,
    });
    return response.data;
};

export const getAuditLogById = async (id, signal) => {
    const response = await apiClient.get(
        `/audit-log/${id}`,
        { signal }
    );
    return response.data;
};

export const deleteAuditLog = async (id) => {
    const response = await apiClient.delete(
        `/audit-log/${id}`
    );
    return response.data;
};