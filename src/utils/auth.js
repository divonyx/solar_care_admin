import { IMAGE_URL } from '../config/api';

const TOKEN_KEY = 'adminToken';
const DATA_KEY = 'adminData';

export const getStoredToken = () => {
    try {
        return localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY) || null;
    } catch {
        return null;
    }
};

export const getStoredAdmin = () => {
    try {
        const raw = localStorage.getItem(DATA_KEY) || sessionStorage.getItem(DATA_KEY);
        return raw ? JSON.parse(raw) : null;
    } catch {
        return null;
    }
};

export const saveAuthSession = (token, admin, rememberMe = true) => {
    try {
        clearAuthSession();
        const storage = rememberMe ? localStorage : sessionStorage;
        if (token) storage.setItem(TOKEN_KEY, token);
        if (admin) storage.setItem(DATA_KEY, JSON.stringify(admin));
    } catch {
        // Ignore storage errors in restricted browser contexts
    }
};

export const updateStoredAdmin = (admin) => {
    try {
        if (!admin) return;
        const useLocal = Boolean(localStorage.getItem(TOKEN_KEY));
        const storage = useLocal ? localStorage : sessionStorage;
        storage.setItem(DATA_KEY, JSON.stringify(admin));
    } catch {
        // Ignore storage errors
    }
};

export const clearAuthSession = () => {
    try {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(DATA_KEY);
        sessionStorage.removeItem(TOKEN_KEY);
        sessionStorage.removeItem(DATA_KEY);
        localStorage.removeItem('solarcare_admin_session');
        sessionStorage.removeItem('solarcare_admin_session');
    } catch {
        // Ignore storage errors
    }
};

export const decodeJwtPayload = (token) => {
    if (!token || typeof token !== 'string') return null;
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    try {
        const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
        const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
        return JSON.parse(atob(padded));
    } catch {
        return null;
    }
};

export const isTokenExpired = (token) => {
    const payload = decodeJwtPayload(token);
    if (!payload) return true;
    if (!payload.exp) return false;
    return payload.exp * 1000 <= Date.now();
};

export const normalizeRoleName = (role) => {
    if (!role) return 'Administrator';
    const raw =
        typeof role === 'string'
            ? role
            : role.slug || role.name || '';
    const key = raw.toLowerCase().trim();

    if (key === 'admin' || key === 'administrator' || key === 'super admin' || key === 'super_admin') {
        return 'Administrator';
    }
    if (key === 'operations_manager' || key === 'operations manager' || key === 'ops') {
        return 'Operations Manager';
    }
    if (key === 'finance' || key === 'support' || key === 'finance_support' || key === 'finance / support') {
        return 'Finance / Support';
    }
    if (key === 'supervisor') {
        return 'Supervisor';
    }
    return typeof role === 'object' && role.name ? role.name : String(role);
};

export const resolveMediaUrl = (pathOrUrl) => {
    if (!pathOrUrl) return null;
    const raw = String(pathOrUrl).trim();
    if (!raw) return null;
    if (/^https?:\/\//i.test(raw)) {
        return raw.replace(/^http:\/\//i, 'https://');
    }
    const normalizedPath = raw.startsWith('/') ? raw : `/${raw}`;
    return `${IMAGE_URL}${normalizedPath}`;
};

export const resolveProfileImageUrl = (admin) => {
    if (!admin) return null;
    if (admin.profile_image) {
        return resolveMediaUrl(admin.profile_image);
    }
    if (admin.profile_image_url) {
        return resolveMediaUrl(admin.profile_image_url);
    }
    return null;
};

export const LANGUAGE_LABELS = {
    en: 'English',
    hi: 'Hindi',
    gu: 'Gujarati',
};

export const LANGUAGE_CODES = {
    English: 'en',
    Hindi: 'hi',
    Gujarati: 'gu',
};