
const {
    addToCart,
    getCartByUserId,
    updateCartQuantity,
    removeFromCart,
    clearCart,
} = require('../models/cartModel');

const db = require('../config/db');

const parsePositiveInt = (value) => {
    if (
        (typeof value !== 'string' && typeof value !== 'number') ||
        typeof value === 'boolean'
    ) {
        return null;
    }

    const parsed = Number(String(value).trim());

    return Number.isSafeInteger(parsed) && parsed > 0
        ? parsed
        : null;
};

// Missing or null variant_id means a legacy product without variants.
const parseVariantId = (value) => {
    if (value === undefined || value === null || value === '') {
        return { valid: true, value: null };
    }

    const parsed = parsePositiveInt(value);

    return {
        valid: parsed !== null,
        value: parsed,
    };
};

// ADD PRODUCT TO CART
const addProductToCart = async (req, res) => {
    try {
        const userId = req.user.id;

        const {
            product_id,
            quantity,
            variant_id,
        } = req.body || {};

        const productId = parsePositiveInt(product_id);
        const productQuantity = parsePositiveInt(quantity);
        const parsedVariant = parseVariantId(variant_id);

        if (!productId || !productQuantity || !parsedVariant.valid) {
            return res.status(400).json({
                message: 'Valid product ID, quantity and variant ID are required',
            });
        }

        const [products] = await db.execute(
            `SELECT
        p.id,
        p.store_id,
        p.stock
     FROM products p
     INNER JOIN stores s
        ON p.store_id = s.id
     WHERE p.id = ?
       AND s.is_active = 1`,
            [productId]
        );

        if (!products.length) {
            return res.status(404).json({
                message: 'Product not found',
            });
        }

        const product = products[0];
        const storeId = product.store_id;
        let variantId = parsedVariant.value;

        const requestedStoreId =
            req.body.store_id ?? req.body.storeId;

        if (requestedStoreId !== undefined) {
            const parsedStoreId = parsePositiveInt(requestedStoreId);

            if (!parsedStoreId || parsedStoreId !== storeId) {
                return res.status(400).json({
                    message: 'Product does not belong to the selected store',
                });
            }
        }

        const [variants] = await db.execute(
            `SELECT id, stock
             FROM product_variants
             WHERE product_id = ?
               AND store_id = ?`,
            [productId, storeId]
        );

        let availableStock = Number(product.stock);

        if (variants.length > 0) {

            // Automatically select first available variant
            if (!variantId) {
                const defaultVariant = variants.find(
                    (variant) => Number(variant.stock) > 0
                );

                if (!defaultVariant) {
                    return res.status(400).json({
                        message: 'This product is currently out of stock',
                    });
                }

                variantId = Number(defaultVariant.id);
            }

            const selectedVariant = variants.find(
                (variant) => Number(variant.id) === Number(variantId)
            );

            if (!selectedVariant) {
                return res.status(400).json({
                    message: 'Invalid product variant selected',
                });
            }

            availableStock = Number(selectedVariant.stock);

        } else if (variantId !== null) {

            return res.status(400).json({
                message: 'This product does not have the selected variant',
            });

        }

        const [existingItems] = await db.execute(
            `SELECT quantity
             FROM cart_items
             WHERE user_id = ?
               AND store_id = ?
               AND product_id = ?
               AND variant_id <=> ?`,
            [userId, storeId, productId, variantId]
        );

        const existingQuantity = existingItems.length
            ? Number(existingItems[0].quantity)
            : 0;

        if (existingQuantity + productQuantity > availableStock) {
            return res.status(400).json({
                message: 'Requested quantity exceeds available stock',
            });
        }

        await addToCart(
            userId,
            storeId,
            productId,
            variantId,
            productQuantity
        );

        return res.status(200).json({
            message: 'Product added to cart successfully',
        });
    } catch (error) {
        console.error('Add to cart error:', error);

        return res.status(500).json({
            message: 'Server error while adding product to cart',
        });
    }
};

// GET CUSTOMER CART
// No store_id means fetch all stores.
const getUserCart = async (req, res) => {
    try {
        const userId = req.user.id;

        const rawStoreId =
            req.query.store_id ?? req.query.storeId;

        let storeId = null;

        if (rawStoreId !== undefined) {
            storeId = parsePositiveInt(rawStoreId);

            if (!storeId) {
                return res.status(400).json({
                    message: 'Invalid store ID',
                });
            }

            const [stores] = await db.execute(
                'SELECT id FROM stores WHERE id = ? AND is_active = 1',
                [storeId]
            );

            if (!stores.length) {
                return res.status(404).json({
                    message: 'Store not found',
                });
            }
        }

        const cartItems = await getCartByUserId(userId, storeId);

        const totalPrice = cartItems.reduce(
            (total, item) =>
                total + Number(item.price) * Number(item.quantity),
            0
        );

        return res.status(200).json({
            message: 'Cart fetched successfully',
            count: cartItems.length,
            cartItems,
            totalPrice,
        });
    } catch (error) {
        console.error('Get cart error:', error);

        return res.status(500).json({
            message: 'Server error while fetching cart',
        });
    }
};

// UPDATE CART QUANTITY
const updateUserCart = async (req, res) => {
    try {
        const userId = req.user.id;

        const {
            product_id,
            store_id,
            quantity,
            variant_id,
        } = req.body || {};

        const productId = parsePositiveInt(product_id);
        const storeId = parsePositiveInt(store_id);
        const productQuantity = parsePositiveInt(quantity);
        const parsedVariant = parseVariantId(variant_id);

        if (
            !productId ||
            !storeId ||
            !productQuantity ||
            !parsedVariant.valid
        ) {
            return res.status(400).json({
                message: 'Valid product ID, store ID and quantity are required',
            });
        }

        const variantId = parsedVariant.value;

        const [stores] = await db.execute(
            'SELECT id FROM stores WHERE id = ? AND is_active = 1',
            [storeId]
        );

        if (!stores.length) {
            return res.status(404).json({
                message: 'Store not found',
            });
        }

        const [products] = await db.execute(
            `SELECT id, stock
             FROM products
             WHERE id = ? AND store_id = ?`,
            [productId, storeId]
        );

        if (!products.length) {
            return res.status(404).json({
                message: 'Product not found in this store',
            });
        }

        const [variants] = await db.execute(
            `SELECT id, stock
             FROM product_variants
             WHERE product_id = ?
               AND store_id = ?`,
            [productId, storeId]
        );

        let availableStock = Number(products[0].stock);

        if (variants.length > 0) {
            if (!variantId) {
                return res.status(400).json({
                    message: 'Please select a product variant',
                });
            }

            const selectedVariant = variants.find(
                (variant) => Number(variant.id) === variantId
            );

            if (!selectedVariant) {
                return res.status(400).json({
                    message: 'Invalid product variant selected',
                });
            }

            availableStock = Number(selectedVariant.stock);
        } else if (variantId !== null) {
            return res.status(400).json({
                message: 'Invalid product variant',
            });
        }

        if (productQuantity > availableStock) {
            return res.status(400).json({
                message: 'Requested quantity exceeds available stock',
            });
        }

        const [cartItems] = await db.execute(
            `SELECT id
             FROM cart_items
             WHERE user_id = ?
               AND store_id = ?
               AND product_id = ?
               AND variant_id <=> ?`,
            [userId, storeId, productId, variantId]
        );

        if (!cartItems.length) {
            return res.status(404).json({
                message: 'Cart item not found',
            });
        }

        await updateCartQuantity(
            userId,
            storeId,
            productId,
            variantId,
            productQuantity
        );

        return res.status(200).json({
            message: 'Cart quantity updated successfully',
        });
    } catch (error) {
        console.error('Update cart error:', error);

        return res.status(500).json({
            message: 'Server error while updating cart',
        });
    }
};

// REMOVE PRODUCT FROM CART
const removeCartProduct = async (req, res) => {
    try {
        const userId = req.user.id;

        const productId = parsePositiveInt(req.params.product_id);
        const storeId = parsePositiveInt(
            req.query.store_id ?? req.query.storeId
        );
        const parsedVariant = parseVariantId(req.query.variant_id);

        if (!productId || !storeId || !parsedVariant.valid) {
            return res.status(400).json({
                message: 'Valid product ID, store ID and variant ID are required',
            });
        }

        const [stores] = await db.execute(
            'SELECT id FROM stores WHERE id = ? AND is_active = 1',
            [storeId]
        );

        if (!stores.length) {
            return res.status(404).json({
                message: 'Store not found',
            });
        }

        const result = await removeFromCart(
            userId,
            storeId,
            productId,
            parsedVariant.value
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: 'Cart item not found',
            });
        }

        return res.status(200).json({
            message: 'Product removed from cart successfully',
        });
    } catch (error) {
        console.error('Remove cart error:', error);

        return res.status(500).json({
            message: 'Server error while removing cart product',
        });
    }
};

// CLEAR CART
// No store_id means clear all stores.
const clearUserCart = async (req, res) => {
    try {
        const userId = req.user.id;

        const rawStoreId =
            req.query.store_id ?? req.query.storeId;

        let storeId = null;

        if (rawStoreId !== undefined) {
            storeId = parsePositiveInt(rawStoreId);

            if (!storeId) {
                return res.status(400).json({
                    message: 'Invalid store ID',
                });
            }

            const [stores] = await db.execute(
                'SELECT id FROM stores WHERE id = ? AND is_active = 1',
                [storeId]
            );

            if (!stores.length) {
                return res.status(404).json({
                    message: 'Store not found',
                });
            }
        }

        await clearCart(userId, storeId);

        return res.status(200).json({
            message: 'Cart cleared successfully',
        });
    } catch (error) {
        console.error('Clear cart error:', error);

        return res.status(500).json({
            message: 'Server error while clearing cart',
        });
    }
};

module.exports = {
    addProductToCart,
    getUserCart,
    updateUserCart,
    removeCartProduct,
    clearUserCart,
};
