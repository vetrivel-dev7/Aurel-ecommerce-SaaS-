
const db = require('../config/db');

// ADD PRODUCT TO STORE-SPECIFIC WISHLIST
const addToWishlist = async (user_id, store_id, product_id) => {
    const [result] = await db.execute(
        `INSERT INTO wishlist_items
            (user_id, store_id, product_id)
         VALUES (?, ?, ?)`,
        [user_id, store_id, product_id]
    );

    return result;
};

// GET USER WISHLIST ACROSS ALL STORES
const getWishlistByUserId = async (user_id, store_id = null) => {
    const [rows] = await db.execute(
        `SELECT
            wishlist_items.id,
            wishlist_items.store_id,
            wishlist_items.product_id,
            products.name,
            products.description,
            products.price,
            products.image_url,
            products.stock,
            stores.store_name,
            stores.slug AS store_slug
         FROM wishlist_items
         INNER JOIN products
            ON wishlist_items.product_id = products.id
            AND wishlist_items.store_id = products.store_id
         LEFT JOIN stores
            ON wishlist_items.store_id = stores.id
         WHERE wishlist_items.user_id = ?
            AND (? IS NULL OR wishlist_items.store_id = ?)
         ORDER BY wishlist_items.id DESC`,
        [user_id, store_id, store_id]
    );

    return rows;
};

// REMOVE PRODUCT FROM ONE STORE WISHLIST
const removeFromWishlist = async (user_id, store_id, product_id) => {
    const [result] = await db.execute(
        `DELETE FROM wishlist_items
         WHERE user_id = ?
            AND store_id = ?
            AND product_id = ?`,
        [user_id, store_id, product_id]
    );

    return result;
};

// CLEAR USER WISHLIST ACROSS ALL STORES
const clearWishlist = async (user_id, store_id = null) => {
    let query = `
        DELETE FROM wishlist_items
        WHERE user_id = ?
    `;

    const params = [user_id];

    if (store_id !== null) {
        query += ' AND store_id = ?';
        params.push(store_id);
    }

    const [result] = await db.execute(query, params);

    return result;
};

module.exports = {
    addToWishlist,
    getWishlistByUserId,
    removeFromWishlist,
    clearWishlist,
};
