import api from './api';

export const getMyWishlist = async (storeId = null) => {
    const response = await api.get('/wishlist', {
        params: storeId ? { store_id: storeId } : {},
    });
    return response.data;
};

// ADD PRODUCT TO WISHLIST
export const addToWishlist = async (productId) => {
    const response = await api.post('/wishlist', {
        product_id: productId,
    });

    return response.data;
};

// REMOVE PRODUCT FROM WISHLIST
export const removeWishlistProduct = async (productId, storeId) => {
    const response = await api.delete(`/wishlist/${productId}`, {
        params: { store_id: storeId },
    });

    return response.data;
};

// CLEAR SELECTED STORE WISHLIST
export const clearMyWishlist = async (storeId) => {
    const response = await api.delete('/wishlist', {
        params: { store_id: storeId },
    });

    return response.data;
};