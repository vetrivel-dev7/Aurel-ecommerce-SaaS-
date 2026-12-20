
import api from './api';

// GET CUSTOMER CART
// Without storeId, fetch all stores.
export const getMyCart = async (storeId = null) => {
    const response = await api.get('/cart', {
        params: storeId ? { store_id: storeId } : {},
    });

    return response.data;
};

// UPDATE CART QUANTITY
export const updateCartQuantity = async (
    productId,
    storeId,
    quantity,
    variantId = null
) => {
    const response = await api.put('/cart', {
        product_id: productId,
        store_id: storeId,
        quantity,
        variant_id: variantId,
    });

    return response.data;
};

// REMOVE PRODUCT FROM CART
export const removeCartProduct = async (
    productId,
    storeId,
    variantId = null
) => {
    const response = await api.delete(`/cart/${productId}`, {
        params: {
            store_id: storeId,
            variant_id: variantId,
        },
    });

    return response.data;
};

// CLEAR ENTIRE CART
export const clearMyCart = async (storeId = null) => {
    const response = await api.delete('/cart', {
        params: storeId ? { store_id: storeId } : {},
    });

    return response.data;
};
