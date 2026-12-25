import apiClient from '../../../config/apiClient';
import { clearAuthSession } from '../../../utils/auth';

export const loginAdmin = async (credentials) => {
    const response = await apiClient.post('/auth/login', {
        email: credentials.email,
        password: credentials.password,
    });
    return response.data;
};

export const logoutAdmin = () => {
    clearAuthSession();
};

export const getProfile = async () => {
    const response = await apiClient.get('/auth/profile');
    return response.data;
};

export const updateProfile = async (data) => {
    let payload = data;
    if (!(data instanceof FormData)) {
        payload = new FormData();
        Object.entries(data || {}).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== '') {
                payload.append(key, value);
            }
        });
    }
    const response = await apiClient.put('/auth/profile', payload);
    return response.data;
};

export const changePassword = async (data) => {
    const response = await apiClient.put('/auth/change-password', {
        current_password: data.current_password,
        new_password: data.new_password,
        confirm_password: data.confirm_password,
    });
    return response.data;
};