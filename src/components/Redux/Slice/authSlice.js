import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import * as authService from '../Services/authServices';
import {
    clearAuthSession,
    getStoredAdmin,
    getStoredToken,
    isTokenExpired,
    saveAuthSession,
    updateStoredAdmin,
} from '../../../utils/auth';

const extractErrorMessage = (error) =>
    error?.response?.data?.message ||
    error?.response?.data?.error ||
    error?.message ||
    'Something went wrong. Please try again.';

const getInitialToken = () => {
    const token = getStoredToken();
    if (!token || isTokenExpired(token)) {
        clearAuthSession();
        return null;
    }
    return token;
};

const getInitialAdmin = () => {
    const token = getStoredToken();
    if (!token || isTokenExpired(token)) {
        return null;
    }
    return getStoredAdmin();
};

export const loginAdmin = createAsyncThunk(
    'auth/loginAdmin',
    async ({ email, password, rememberMe = true }, { rejectWithValue }) => {
        try {
            const data = await authService.loginAdmin({ email, password });
            if (data?.success && data?.token) {
                saveAuthSession(data.token, data.data, rememberMe);
            }
            return data;
        } catch (error) {
            return rejectWithValue(extractErrorMessage(error));
        }
    }
);

export const fetchProfile = createAsyncThunk(
    'auth/fetchProfile',
    async (_, { rejectWithValue }) => {
        try {
            const data = await authService.getProfile();
            if (data?.success && data?.data) {
                updateStoredAdmin(data.data);
            }
            return data;
        } catch (error) {
            return rejectWithValue(extractErrorMessage(error));
        }
    }
);

export const updateProfile = createAsyncThunk(
    'auth/updateProfile',
    async (profilePayload, { rejectWithValue }) => {
        try {
            const data = await authService.updateProfile(profilePayload);
            if (data?.success && data?.data) {
                updateStoredAdmin(data.data);
            }
            return data;
        } catch (error) {
            return rejectWithValue(extractErrorMessage(error));
        }
    }
);

export const changePassword = createAsyncThunk(
    'auth/changePassword',
    async (passwordPayload, { rejectWithValue }) => {
        try {
            const data = await authService.changePassword(passwordPayload);
            return data;
        } catch (error) {
            return rejectWithValue(extractErrorMessage(error));
        }
    }
);

const initialState = {
    admin: getInitialAdmin(),
    token: getInitialToken(),
    loading: false,
    profileLoading: false,
    updateLoading: false,
    passwordLoading: false,
    error: null,
    success: false,
    message: '',
};

const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        logout: (state) => {
            clearAuthSession();
            state.admin = null;
            state.token = null;
            state.loading = false;
            state.profileLoading = false;
            state.updateLoading = false;
            state.passwordLoading = false;
            state.error = null;
            state.success = false;
            state.message = '';
        },
        clearError: (state) => {
            state.error = null;
        },
        updateAdminData: (state, action) => {
            state.admin = { ...state.admin, ...action.payload };
            updateStoredAdmin(state.admin);
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(loginAdmin.pending, (state) => {
                state.loading = true;
                state.error = null;
                state.success = false;
            })
            .addCase(loginAdmin.fulfilled, (state, action) => {
                state.loading = false;
                state.success = Boolean(action.payload?.success);
                state.admin = action.payload?.data || null;
                state.token = action.payload?.token || null;
                state.message = action.payload?.message || 'Login successful';
            })
            .addCase(loginAdmin.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
                state.success = false;
            })

            .addCase(fetchProfile.pending, (state) => {
                state.profileLoading = true;
                state.error = null;
            })
            .addCase(fetchProfile.fulfilled, (state, action) => {
                state.profileLoading = false;
                if (action.payload?.data) {
                    state.admin = action.payload.data;
                }
                state.message = action.payload?.message || '';
            })
            .addCase(fetchProfile.rejected, (state, action) => {
                state.profileLoading = false;
                state.error = action.payload;
            })

            .addCase(updateProfile.pending, (state) => {
                state.updateLoading = true;
                state.error = null;
                state.success = false;
            })
            .addCase(updateProfile.fulfilled, (state, action) => {
                state.updateLoading = false;
                state.success = Boolean(action.payload?.success);
                if (action.payload?.data) {
                    state.admin = action.payload.data;
                }
                state.message = action.payload?.message || 'Profile updated successfully';
            })
            .addCase(updateProfile.rejected, (state, action) => {
                state.updateLoading = false;
                state.error = action.payload;
                state.success = false;
            })

            .addCase(changePassword.pending, (state) => {
                state.passwordLoading = true;
                state.error = null;
                state.success = false;
            })
            .addCase(changePassword.fulfilled, (state, action) => {
                state.passwordLoading = false;
                state.success = Boolean(action.payload?.success);
                state.message = action.payload?.message || 'Password changed successfully';
            })
            .addCase(changePassword.rejected, (state, action) => {
                state.passwordLoading = false;
                state.error = action.payload;
                state.success = false;
            });
    },
});

export const { logout, clearError, updateAdminData } = authSlice.actions;
export default authSlice.reducer;