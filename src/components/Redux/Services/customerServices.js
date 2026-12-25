import apiClient from '../../../config/apiClient';

export const getCustomers = async (params = {}, signal) => {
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
    if (params?.category && params.category !== 'All') {
        queryParams.category = params.category.toLowerCase();
    }
    if (params?.status && params.status !== 'All') {
        queryParams.status = params.status.toLowerCase();
    }

    const response = await apiClient.get('/customer', {
        params: queryParams,
        signal,
    });
    return response.data;
};

export const getCustomerById = async (id, signal) => {
    const response = await apiClient.get(
        `/customer/${id}`,
        { signal }
    );
    return response.data;
};

export const getCustomerAddresses = async (customerId, signal) => {
    const response = await apiClient.get(
        `/customer/${customerId}/address`,
        { signal }
    );
    return response.data;
};

export const getCustomerInstallations = async (customerId, signal) => {
    const response = await apiClient.get(
        `/customer/${customerId}/installation`,
        { signal }
    );
    return response.data;
};

export const updateCustomerStatus = async (id, status) => {
    const response = await apiClient.patch(
        `/customer/${id}/status`, {
        status,
    });
    return response.data;
};

export const updateCustomerAddressStatus = async (addressId, status) => {
    const response = await apiClient.patch(
        `/customer/address/${addressId}/status`, {
        status,
    });
    return response.data;
};

export const updateCustomerInstallationStatus = async (installationId, status) => {
    const response = await apiClient.patch(
        `/customer/installation/${installationId}/status`, {
        status,
    });
    return response.data;
};