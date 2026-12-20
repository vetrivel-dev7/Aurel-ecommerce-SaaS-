
const {
    addToWishlist,
    getWishlistByUserId,
    removeFromWishlist,
    clearWishlist,
} = require('../models/wishlistModel');

const db = require('../config/db');

// STRICT POSITIVE INTEGER VALIDATION
const parsePositiveInt = (value) => {
    if (
        value === undefined ||
        value === null ||
        typeof value === 'boolean' ||
        typeof value === 'object'
    ) {
        return null;
    }

    const str = String(value).trim();

    if (!/^[1-9]\d*$/.test(str)) {
        return null;
    }

    const number = Number(str);

    return Number.isSafeInteger(number) ? number : null;
};

// RESOLVE STORE ID
// Existing AUREL storefront defaults to store ID 1.
const resolveStoreId = (req, source = 'query') => {
    const value = source === 'body'
        ? req.body?.store_id ?? req.body?.storeId
        : req.query?.store_id ?? req.query?.storeId;

    if (value === undefined) {
        return 1;
    }

    return parsePositiveInt(value);
};

// VERIFY ACTIVE STORE EXISTS
const storeExists = async (storeId) => {
    const [stores] = await db.execute(
        'SELECT id FROM stores WHERE id = ? AND is_active = 1',
        [storeId]
    );

    return stores.length > 0;
};

// ADD PRODUCT TO WISHLIST
const addProductToWishlist = async (req, res) => {
    try {
        const user_id = req.user.id;
        const productId = parsePositiveInt(req.body?.product_id);

        if (!productId) {
            return res.status(400).json({
                message: 'Valid product ID is required',
            });
        }

        const [products] = await db.execute(
            `SELECT products.id, products.store_id
 FROM products
 INNER JOIN stores ON products.store_id = stores.id
 WHERE products.id = ? AND stores.is_active = 1`,
            [productId]
        );

        if (products.length === 0) {
            return res.status(404).json({
                message: 'Product not found',
            });
        }

        const storeId = products[0].store_id;

        const requestedStoreValue =
            req.body?.store_id ?? req.body?.storeId;

        if (requestedStoreValue !== undefined) {
            const requestedStoreId = parsePositiveInt(requestedStoreValue);

            if (!requestedStoreId) {
                return res.status(400).json({
                    message: 'Invalid store ID',
                });
            }

            if (requestedStoreId !== storeId) {
                return res.status(404).json({
                    message: 'Product not found in the selected store',
                });
            }
        }

        await addToWishlist(user_id, storeId, productId);

        return res.status(201).json({
            message: 'Product added to wishlist successfully',
            store_id: storeId,
        });

    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                message: 'Product already exists in wishlist',
            });
        }

        console.error('Add wishlist error:', error);

        return res.status(500).json({
            message: 'Server error while adding product to wishlist',
        });
    }
};

// GET USER WISHLIST BY STORE
const getUserWishlist = async (req, res) => {
    try {
        const user_id = req.user.id;
        const storeId = resolveStoreId(req, 'query');

        if (!storeId) {
            return res.status(400).json({
                message: 'Valid store ID is required',
            });
        }

        const exists = await storeExists(storeId);

        if (!exists) {
            return res.status(404).json({
                message: 'Store not found',
            });
        }

        const wishlistItems = await getWishlistByUserId(
            user_id,
            storeId
        );

        return res.status(200).json({
            message: 'Wishlist fetched successfully',
            wishlistItems,
        });

    } catch (error) {
        console.error('Get wishlist error:', error);

        return res.status(500).json({
            message: 'Server error while fetching wishlist',
        });
    }
};

// REMOVE PRODUCT FROM WISHLIST
const removeWishlistProduct = async (req, res) => {
    try {
        const user_id = req.user.id;
        const productId = parsePositiveInt(req.params.product_id);
        const storeId = resolveStoreId(req, 'query');

        if (!productId || !storeId) {
            return res.status(400).json({
                message: 'Valid product ID and store ID are required',
            });
        }

        const exists = await storeExists(storeId);

        if (!exists) {
            return res.status(404).json({
                message: 'Store not found',
            });
        }

        const result = await removeFromWishlist(
            user_id,
            storeId,
            productId
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: 'Product not found in wishlist',
            });
        }

        return res.status(200).json({
            message: 'Product removed from wishlist successfully',
            store_id: storeId,
        });

    } catch (error) {
        console.error('Remove wishlist error:', error);

        return res.status(500).json({
            message: 'Server error while removing wishlist product',
        });
    }
};


// CLEAR WISHLIST BY STORE
const clearUserWishlist = async (req, res) => {
    try {
        const user_id = req.user.id;
        const storeId = resolveStoreId(req, 'query');

        if (!storeId) {
            return res.status(400).json({
                message: 'Valid store ID is required',
            });
        }

        const exists = await storeExists(storeId);

        if (!exists) {
            return res.status(404).json({
                message: 'Store not found',
            });
        }

        await clearWishlist(user_id, storeId);

        return res.status(200).json({
            message: 'Wishlist cleared successfully',
            store_id: storeId,
        });

    } catch (error) {
        console.error('Clear wishlist error:', error);

        return res.status(500).json({
            message: 'Server error while clearing wishlist',
        });
    }
};


module.exports = {
    addProductToWishlist,
    getUserWishlist,
    removeWishlistProduct,
    clearUserWishlist,
};
