import api from './api';

export const getAdminProducts = async () => {
    const response = await api.get('/products/admin');
    return response.data;
};

export const addAdminProduct = async (productData) => {
    const response = await api.post('/products', productData);
    return response.data;
};

export const updateAdminProduct = async (id, productData) => {
    const response = await api.put(`/products/${id}`, productData);
    return response.data;
};

export const deleteAdminProduct = async (id) => {
    const response = await api.delete(`/products/${id}`);
    return response.data;
};

export const uploadProductImage = async (formData) => {
    const response = await api.post('/products/upload-image', formData);
    return response.data;
};