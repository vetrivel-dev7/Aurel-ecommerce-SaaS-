
import api from './api';

// GET MY STORES
export const getMyStores = async () => {
    const response = await api.get('/stores/my-stores');
    return response.data;
};

// GET PUBLIC STORE DETAILS BY SLUG
export const getStoreBySlug = async (slug) => {
    const response = await api.get(`/stores/slug/${encodeURIComponent(slug)}`);
    return response.data.store;
};

// GET STORE OWNER DASHBOARD STATISTICS
export const getMyStoreDashboard = async () => {
    const response = await api.get('/stores/my-dashboard');
    return response.data;
};

// GET MY STORE DETAILS
export const getMyStore = async () => {
    const response = await api.get('/stores/my-store');
    return response.data.store;
};

// UPDATE MY STORE DETAILS
export const updateMyStore = async (storeData) => {
    const response = await api.put('/stores/my-store', storeData);
    return response.data;
};