
import api from './api';

// GET PRODUCTS - supports individual store slug
export const getAllProducts = async (storeSlug = null) => {
    const response = await api.get('/products', {
        params: storeSlug ? { store_slug: storeSlug } : {},
    });

    return response.data.products;
};

// GET SINGLE PRODUCT - supports product slug and store slug
export const getProductById = async (slug, storeSlug = null) => {
    const response = await api.get(
        `/products/${encodeURIComponent(slug)}`,
        {
            params: storeSlug ? { store_slug: storeSlug } : {},
        }
    );

    return response.data;
};

// ADD TO CART - supports size and colour variants
export const addToCart = async (
    productId,
    quantity = 1,
    variantId = null,
    storeId = null
) => {
    const response = await api.post('/cart', {
        product_id: productId,
        variant_id: variantId,
        quantity,
        ...(storeId ? { store_id: storeId } : {}),
    });

    return response.data;
};
