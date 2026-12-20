const db = require('../config/db');

// CREATE STORE
const createStore = async ({
    owner_id,
    store_name,
    slug,
    description,
    logo_url,
    contact_email,
    contact_phone,
}) => {
    const [result] = await db.execute(
        `INSERT INTO stores
            (owner_id, store_name, slug, description, logo_url, contact_email, contact_phone)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
            owner_id,
            store_name,
            slug,
            description,
            logo_url,
            contact_email,
            contact_phone,
        ]
    );

    return result;
};

// GET STORE DETAILS FOR VERIFIED OWNER
const getStoreByIdForOwner = async (store_id, owner_id) => {
    const [rows] = await db.execute(
        `SELECT
            id,
            owner_id,
            store_name,
            slug,
            description,
            logo_url,
            contact_email,
            contact_phone,
            created_at
         FROM stores
         WHERE id = ? AND owner_id = ?`,
        [store_id, owner_id]
    );

    return rows[0] || null;
};

// UPDATE STORE FOR VERIFIED OWNER
const updateStoreByIdAndOwner = async (
    store_id,
    owner_id,
    {
        store_name,
        slug,
        description,
        logo_url,
        contact_email,
        contact_phone,
    }
) => {
    const [result] = await db.execute(
        `UPDATE stores
         SET store_name = ?,
             slug = ?,
             description = ?,
             logo_url = ?,
             contact_email = ?,
             contact_phone = ?
         WHERE id = ? AND owner_id = ?`,
        [
            store_name,
            slug,
            description,
            logo_url,
            contact_email,
            contact_phone,
            store_id,
            owner_id,
        ]
    );

    return result;
};

// DELETE STORE FOR VERIFIED OWNER (NEVER DELETE STORE ID 1)
const deleteStoreByIdAndOwner = async (store_id, owner_id) => {
    const [result] = await db.execute(
        `DELETE FROM stores
         WHERE id = ? AND owner_id = ? AND id <> 1`,
        [store_id, owner_id]
    );

    return result;
};

// GET ALL STORES OWNED BY USER
const getStoresByOwnerId = async (owner_id) => {
    const [rows] = await db.execute(
        `SELECT
            id,
            owner_id,
            store_name,
            slug,
            description,
            logo_url,
            contact_email,
            contact_phone,
            created_at
         FROM stores
         WHERE owner_id = ?
         ORDER BY id ASC`,
        [owner_id]
    );

    return rows;
};


// GET TOTAL STORE COUNT
const getTotalStoreCount = async () => {
    const [rows] = await db.execute(
        'SELECT COUNT(*) AS total_stores FROM stores'
    );

    return Number(rows[0].total_stores);
};

// GET ALL STORES WITH OWNER DETAILS
const getAllStoresForSuperAdmin = async () => {
    const [rows] = await db.execute(
        `SELECT
            s.id,
            s.store_name,
            s.slug,
            s.description,
            s.logo_url,
            s.contact_email,
            s.contact_phone,
            s.is_active,
            s.created_at,
            s.owner_id,
            u.name AS owner_name,
            u.email AS owner_email
         FROM stores s
         LEFT JOIN users u ON s.owner_id = u.id
         ORDER BY s.id DESC`
    );

    return rows;
};


// UPDATE STORE ACTIVE STATUS (SUPER ADMIN)
const updateStoreActiveStatus = async (store_id, is_active) => {
    if (
        !Number.isSafeInteger(Number(store_id)) ||
        Number(store_id) <= 0 ||
        Number(store_id) === 1
    ) {
        throw new Error('Invalid store ID');
    }

    if (is_active !== 0 && is_active !== 1) {
        throw new Error('Invalid store active status');
    }

    const [result] = await db.execute(
        `UPDATE stores
         SET is_active = ?
         WHERE id = ? AND id <> 1`,
        [is_active, Number(store_id)]
    );

    if (result.affectedRows === 0) {
        const [rows] = await db.execute(
            `SELECT id
             FROM stores
             WHERE id = ? AND id <> 1`,
            [Number(store_id)]
        );

        if (rows.length === 0) {
            return {
                affectedRows: 0,
                changedRows: 0,
            };
        }

        return {
            affectedRows: 1,
            changedRows: 0,
        };
    }

    return result;
};




// GET PUBLIC STORE BY SLUG
const getStoreBySlug = async (slug) => {
    const [rows] = await db.execute(
        `SELECT id, store_name, slug
         FROM stores
         WHERE slug = ? AND is_active = 1
         LIMIT 1`,
        [slug]
    );

    return rows[0] || null;
};


module.exports = {
    createStore,
    getStoreByIdForOwner,
    getStoresByOwnerId,
    getStoreBySlug,
    updateStoreByIdAndOwner,
    deleteStoreByIdAndOwner,
    getTotalStoreCount,
    getAllStoresForSuperAdmin,
    updateStoreActiveStatus,
};
