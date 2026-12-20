
import api from './api';

// GET ALL PRODUCTS
export const getAllProducts = async (storeSlug = null) => {
    const response = await api.get('/products', {
        params: storeSlug
            ? { store_slug: storeSlug }
            : {},
    });

    return response.data.products;
};

// GET SINGLE PRODUCT
export const getProductById = async (id, storeSlug = null) => {
    const response = await api.get(`/products/${id}`, {
        params: storeSlug
            ? { store_slug: storeSlug }
            : {},
    });

    return response.data;
};
