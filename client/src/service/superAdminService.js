import api from './api';

// GET SUPER ADMIN DASHBOARD DATA
export const getSuperAdminDashboard = async () => {
    const response = await api.get('/super-admin/dashboard');
    return response.data;
};

// ACTIVATE / DEACTIVATE STORE
export const updateStoreStatus = async (storeId, is_active) => {
    const response = await api.patch(
        `/super-admin/stores/${storeId}/status`,
        { is_active }
    );

    return response.data;
};