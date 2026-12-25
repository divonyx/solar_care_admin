import axios from 'axios';
import { toast } from 'react-hot-toast';
import { API_URL } from './api';
import {
    clearAuthSession,
    getStoredToken,
    isTokenExpired
} from '../utils/auth';

const apiClient = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

let isHandlingAuthError = false;

const handleAuthError = () => {
    if (isHandlingAuthError) return;
    isHandlingAuthError = true;

    clearAuthSession();
    window.dispatchEvent(new Event('storage'));

    Promise.all([
        import('../components/Redux/Store'),
        import('../components/Redux/Slice/authSlice'),
    ])
        .then(([storeMod, sliceMod]) => {
            const store = storeMod.default || storeMod.store;
            const logout = sliceMod.logout;
            if (store && logout) {
                store.dispatch(logout());
            }
        })
        .catch(() => { })
        .finally(() => {
            isHandlingAuthError = false;
        });

    if (window.location.pathname !== '/login') {
        toast.error('Session expired. Please login again.', { id: 'global_auth_error' });
        setTimeout(() => {
            if (window.location.pathname !== '/login') {
                window.location.href = '/login';
            }
        }, 400);
    }
};

apiClient.interceptors.request.use(
    (config) => {
        const token = getStoredToken();
        const isLoginRequest = config.url?.includes('/auth/login');

        if (token && !isLoginRequest) {
            if (isTokenExpired(token)) {
                handleAuthError();
                return Promise.reject(new axios.Cancel('Token expired'));
            }
            config.headers.Authorization = `Bearer ${token}`;
        }

        if (config.data instanceof FormData) {
            delete config.headers['Content-Type'];
        }

        return config;
    },
    (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
    (response) => response,
    (error) => {
        if (axios.isCancel(error)) {
            return Promise.reject(error);
        }

        const status = error.response?.status;
        const message = error.response?.data?.message || error.message;
        const requestUrl = error.config?.url || '';

        if (status === 403) {
            toast.error(message || 'Access denied', { id: 'global_forbidden_error' });
        }

        if (status === 401 && !requestUrl.includes('/auth/login')) {
            handleAuthError();
        }

        return Promise.reject(error);
    }
);

export default apiClient;