
const db = require('../config/db');

const createCategory = async (storeId, name, description) => {
    const [result] = await db.execute(
        `INSERT INTO categories (store_id, name, description)
         VALUES (?, ?, ?)`,
        [storeId, name, description]
    );

    return result.insertId;
};

const getAllCategories = async (storeId) => {
    const [rows] = await db.execute(
        `SELECT *
         FROM categories
         WHERE store_id = ?
         ORDER BY id DESC`,
        [storeId]
    );

    return rows;
};

const getCategoryById = async (id, storeId) => {
    const [rows] = await db.execute(
        `SELECT *
         FROM categories
         WHERE id = ? AND store_id = ?`,
        [id, storeId]
    );

    return rows[0] || null;
};

const updateCategory = async (id, storeId, name, description) => {
    const [result] = await db.execute(
        `UPDATE categories
         SET name = ?, description = ?
         WHERE id = ? AND store_id = ?`,
        [name, description, id, storeId]
    );

    return result;
};

const deleteCategory = async (id, storeId) => {
    const [result] = await db.execute(
        `DELETE FROM categories
         WHERE id = ? AND store_id = ?`,
        [id, storeId]
    );

    return result;
};

const getStoreById = async (storeId) => {
    const [rows] = await db.execute(
        `SELECT id
         FROM stores
         WHERE id = ? AND is_active = 1`,
        [storeId]
    );

    return rows[0] || null;
};
const getStoreBySlug = async (slug) => {
    const [rows] = await db.execute(
        `SELECT id
         FROM stores
         WHERE slug = ? AND is_active = 1`,
        [slug]
    );

    return rows[0] || null;
};



module.exports = {
    createCategory,
    getAllCategories,
    getCategoryById,
    updateCategory,
    deleteCategory,
    getStoreById,
    getStoreBySlug,
};
