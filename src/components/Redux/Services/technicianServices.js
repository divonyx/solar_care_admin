import apiClient from '../../../config/apiClient';

export const getTechnicians = async (params = {}, signal) => {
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
    if (params?.service_zone && params.service_zone !== 'All') {
        queryParams.service_zone = params.service_zone;
    }

    const response = await apiClient.get('/technician', {
        params: queryParams,
        signal,
    });
    return response.data;
};

export const getTechnicianById = async (id, signal) => {
    const response = await apiClient.get(
        `/technician/${id}`,
        { signal }
    );
    return response.data;
};

export const createTechnician = async (formData) => {
    const response = await apiClient.post(
        '/technician',
        formData
    );
    return response.data;
};

export const updateTechnician = async (id, formData) => {
    const response = await apiClient.put
        (`/technician/${id}`,
            formData
        );
    return response.data;
};

export const updateTechnicianStatus = async (id, status) => {
    const response = await apiClient.patch(
        `/technician/${id}/status`,
        {
            status: String(status).toLowerCase(),
        });
    return response.data;
};

export const deleteTechnician = async (id) => {
    const response = await apiClient.delete(
        `/technician/${id}`
    );
    return response.data;
};

export const assignJobsToTechnician = async (payload) => {
    const response = await apiClient.post('/technician/assign', {
        technician_id: Number(payload.technician_id),
        service_ids: (payload.service_ids || []).map((id) => Number(id)),
        scheduled_date: payload.scheduled_date,
        scheduled_slot: payload.scheduled_slot,
        ...(payload.travel_attendance_notes?.trim()
            ? { travel_attendance_notes: payload.travel_attendance_notes.trim() }
            : {}),
    });
    return response.data;
};