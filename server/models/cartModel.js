
const db = require('../config/db');

// ADD PRODUCT / VARIANT TO CART
const addToCart = async (
    userId,
    storeId,
    productId,
    variantId,
    quantity
) => {
    const [result] = await db.execute(
        `INSERT INTO cart_items
            (user_id, store_id, product_id, variant_id, quantity)
         VALUES (?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
            quantity = quantity + VALUES(quantity)`,
        [userId, storeId, productId, variantId, quantity]
    );

    return result;
};

// GET USER CART FOR A STORE
const getCartByUserId = async (userId, storeId) => {
    const [rows] = await db.execute(
        `SELECT
            ci.id AS cart_item_id,
            ci.user_id,
            ci.store_id,
            ci.product_id,
            ci.variant_id,
            ci.quantity,
            p.name,
            p.slug,
            p.price,
            p.image_url,
            CASE
                WHEN ci.variant_id IS NOT NULL THEN pv.stock
                ELSE p.stock
            END AS stock,
            pv.size,
            pv.colour
    FROM cart_items ci
JOIN products p
    ON ci.product_id = p.id
    AND ci.store_id = p.store_id
JOIN stores s
    ON ci.store_id = s.id
    AND s.is_active = 1
LEFT JOIN product_variants pv
    ON ci.variant_id = pv.id
    AND ci.product_id = pv.product_id
    AND ci.store_id = pv.store_id
        WHERE ci.user_id = ?
  AND (? IS NULL OR ci.store_id = ?)
         ORDER BY ci.created_at DESC`,
        [userId, storeId, storeId]
    );

    return rows;
};

// UPDATE CART ITEM QUANTITY
const updateCartQuantity = async (
    userId,
    storeId,
    productId,
    variantId,
    quantity
) => {
    const [result] = await db.execute(
        `UPDATE cart_items
         SET quantity = ?
         WHERE user_id = ?
           AND store_id = ?
           AND product_id = ?
           AND variant_id <=> ?`,
        [quantity, userId, storeId, productId, variantId]
    );

    return result;
};

// REMOVE CART ITEM
const removeFromCart = async (
    userId,
    storeId,
    productId,
    variantId
) => {
    const [result] = await db.execute(
        `DELETE FROM cart_items
         WHERE user_id = ?
           AND store_id = ?
           AND product_id = ?
           AND variant_id <=> ?`,
        [userId, storeId, productId, variantId]
    );

    return result;
};

// CLEAR CART
const clearCart = async (userId, storeId = null) => {
    let query = `DELETE FROM cart_items WHERE user_id = ?`;
    const params = [userId];

    if (storeId !== null && storeId !== undefined) {
        query += ` AND store_id = ?`;
        params.push(storeId);
    }

    const [result] = await db.execute(query, params);

    return result;
};

module.exports = {
    addToCart,
    getCartByUserId,
    updateCartQuantity,
    removeFromCart,
    clearCart
};
