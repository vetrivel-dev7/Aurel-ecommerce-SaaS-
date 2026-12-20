
import api from './api';

// GET ALL CATEGORIES - supports individual store slug
export const getAllCategories = async (storeSlug = null) => {
    const response = await api.get('/categories', {
        params: storeSlug ? { store_slug: storeSlug } : {},
    });

    return response.data;
};

// ADD CATEGORY
export const addCategory = async (categoryData) => {
    const response = await api.post('/categories', categoryData);
    return response.data;
};

// UPDATE CATEGORY
export const updateCategory = async (id, categoryData) => {
    const response = await api.put(`/categories/${id}`, categoryData);
    return response.data;
};

// DELETE CATEGORY
export const deleteCategory = async (id) => {
    const response = await api.delete(`/categories/${id}`);
    return response.data;
};
