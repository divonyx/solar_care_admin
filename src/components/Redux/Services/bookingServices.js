import apiClient from '../../../config/apiClient';

export const getServices = async (params = {}, signal) => {
    const queryParams = {
        page: params?.page || 1,
        limit: params?.limit || 20,
    };

    if (params?.search?.trim()) {
        queryParams.search = params.search.trim();
    }
    if (params?.status && params.status !== 'All') {
        queryParams.status = params.status;
    }
    if (params?.technician_id && params.technician_id !== 'All') {
        queryParams.technician_id = params.technician_id;
    }
    if (params?.category && params.category !== 'All') {
        queryParams.category = params.category.toLowerCase();
    }
    if (params?.date) {
        queryParams.date = params.date;
    }
    if (params?.subscription_id) {
        queryParams.subscription_id = params.subscription_id;
    }

    const response = await apiClient.get('/service', {
        params: queryParams,
        signal,
    });
    return response.data;
};

export const getServiceCalendar = async (params = {}, signal) => {
    const queryParams = {
        view: params?.view || 'month',
        from_date: params?.from_date,
        to_date: params?.to_date,
        category: params?.category && params.category !== 'All' ? params.category.toLowerCase() : 'all',
        service_zone: params?.service_zone && params.service_zone !== 'All' ? params.service_zone : 'all',
        subscription_status:
            params?.subscription_status && params.subscription_status !== 'All'
                ? params.subscription_status.toLowerCase()
                : 'all',
    };

    if (params?.technician_id && params.technician_id !== 'All' && params.technician_id !== 'Unassigned') {
        queryParams.technician_id = params.technician_id;
    }

    const response = await apiClient.get('/service/calendar', {
        params: queryParams,
        signal,
    });
    return response.data;
};

export const getServiceById = async (id, signal) => {
    const response = await apiClient.get(
        `/service/${id}`,
        { signal }
    );
    return response.data;
};

export const assignOrScheduleService = async (id, payload) => {
    const response = await apiClient.patch(
        `/service/${id}`,
        payload
    );
    return response.data;
};

export const completeService = async (id, formData) => {
    const response = await apiClient.patch(
        `/service/${id}/complete`,
        formData
    );
    return response.data;
};

export const deleteService = async (id) => {
    const response = await apiClient.delete(
        `/service/${id}`
    );
    return response.data;
};