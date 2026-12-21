
const db = require('../config/db');

// =========================================
// HELPERS
// =========================================

const generateSlug = (name, productId) => {
    const baseSlug = String(name || '')
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');

    return `${baseSlug || 'product'}-${productId}`;
};

const validateVariants = (variants) => {
    if (!Array.isArray(variants) || variants.length === 0) {
        throw new Error('At least one product variant is required.');
    }

    const combinations = new Set();

    for (const variant of variants) {
        const size = String(variant.size || '').trim();
        const colour = String(variant.colour || '').trim();

        if (
            !variant ||
            typeof variant !== 'object' ||
            typeof variant.stock === 'boolean' ||
            variant.stock === null ||
            (
                typeof variant.stock === 'string' &&
                variant.stock.trim() === ''
            )
        ) {
            throw new Error('Variant stock must be a non-negative integer.');
        }


        const stock = Number(variant.stock);

        if (!size || size.length > 50 || !colour || colour.length > 50) {
            throw new Error('Every variant must have a valid size and colour.');
        }

        if (!Number.isSafeInteger(stock) || stock < 0) {
            throw new Error('Variant stock must be a non-negative integer.');
        }

        const key = `${size.toLowerCase()}::${colour.toLowerCase()}`;

        if (combinations.has(key)) {
            throw new Error('Duplicate size and colour combinations are not allowed.');
        }

        combinations.add(key);
    }
};

const getVariantsByProductIds = async (productIds, connection = db) => {
    if (!productIds.length) {
        return {};
    }

    const placeholders = productIds.map(() => '?').join(',');

    const [rows] = await connection.execute(
        `SELECT
            id,
            product_id,
            store_id,
            size,
            colour,
            stock
         FROM product_variants
         WHERE product_id IN (${placeholders})
         ORDER BY size ASC, colour ASC`,
        productIds
    );

    const variantMap = {};

    for (const variant of rows) {
        if (!variantMap[variant.product_id]) {
            variantMap[variant.product_id] = [];
        }

        variantMap[variant.product_id].push(variant);
    }

    return variantMap;
};

// Save variants without deleting existing variant records.
// Missing combinations are retained with stock = 0.
const saveProductVariants = async (
    connection,
    productId,
    storeId,
    variants
) => {
    validateVariants(variants);

    const [existingVariants] = await connection.execute(
        `SELECT id, size, colour
         FROM product_variants
         WHERE product_id = ? AND store_id = ?
         FOR UPDATE`,
        [productId, storeId]
    );

    const submittedKeys = new Set();

    for (const variant of variants) {
        if (
            !variant ||
            typeof variant !== 'object' ||
            Array.isArray(variant)
        ) {
            throw new Error('Invalid product variant.');
        }

        const size = String(variant.size).trim();
        const colour = String(variant.colour).trim();
        const stock = Number(variant.stock);

        const key = `${size.toLowerCase()}::${colour.toLowerCase()}`;
        submittedKeys.add(key);

        const existing = existingVariants.find(
            item =>
                item.size.toLowerCase() === size.toLowerCase() &&
                item.colour.toLowerCase() === colour.toLowerCase()
        );

        if (existing) {
            await connection.execute(
                `UPDATE product_variants
                 SET stock = ?
                 WHERE id = ? AND product_id = ? AND store_id = ?`,
                [stock, existing.id, productId, storeId]
            );
        } else {
            await connection.execute(
                `INSERT INTO product_variants
                 (product_id, store_id, size, colour, stock)
                 VALUES (?, ?, ?, ?, ?)`,
                [productId, storeId, size, colour, stock]
            );
        }
    }

    for (const existing of existingVariants) {
        const key =
            `${existing.size.toLowerCase()}::${existing.colour.toLowerCase()}`;

        if (!submittedKeys.has(key)) {
            await connection.execute(
                `UPDATE product_variants
                 SET stock = 0
                 WHERE id = ? AND product_id = ? AND store_id = ?`,
                [existing.id, productId, storeId]
            );
        }
    }

    const [totals] = await connection.execute(
        `SELECT COALESCE(SUM(stock), 0) AS total_stock
         FROM product_variants
         WHERE product_id = ? AND store_id = ?`,
        [productId, storeId]
    );

    const totalStock = Number(totals[0].total_stock);

    await connection.execute(
        `UPDATE products
         SET stock = ?
         WHERE id = ? AND store_id = ?`,
        [totalStock, productId, storeId]
    );

    return totalStock;
};


// =========================================
// CREATE PRODUCT
// =========================================

const createProduct = async (
    storeId,
    categoryId,
    name,
    description,
    price,
    stock,
    imageUrl,
    variants
) => {
    const connection = await db.getConnection();

    try {
        await connection.beginTransaction();

        const hasVariants = variants !== undefined && variants !== null;

        if (hasVariants) {
            validateVariants(variants);
        }

        const initialStock = hasVariants
            ? variants.reduce((total, item) => total + Number(item.stock), 0)
            : Number(stock) || 0;

        const [result] = await connection.execute(
            `INSERT INTO products
             (store_id, category_id, name, description, price, stock, image_url, slug)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                storeId,
                categoryId,
                name,
                description,
                price,
                initialStock,
                imageUrl,
                `temporary-${storeId}-${Date.now()}-${Math.random().toString(36).slice(2)}`
            ]
        );

        const productId = result.insertId;
        const slug = generateSlug(name, productId);

        await connection.execute(
            `UPDATE products
             SET slug = ?
             WHERE id = ? AND store_id = ?`,
            [slug, productId, storeId]
        );

        if (hasVariants) {
            await saveProductVariants(
                connection,
                productId,
                storeId,
                variants
            );
        }

        await connection.commit();

        return {
            ...result,
            insertId: productId,
            slug,
            stock: initialStock
        };
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
};


// =========================================
// GET ALL PRODUCTS - STORE SCOPED
// =========================================

const getAllProducts = async (filters = {}) => {
    let sql = `
        SELECT
            products.*,
            categories.name AS category_name
        FROM products
        LEFT JOIN categories
            ON products.category_id = categories.id
            AND products.store_id = categories.store_id
        WHERE products.store_id = ?
    `;

    const values = [filters.storeId];

    if (filters.search) {
        sql += ` AND products.name LIKE ?`;
        values.push(`%${filters.search}%`);
    }

    if (filters.category_id) {
        sql += ` AND products.category_id = ?`;
        values.push(filters.category_id);
    }

    if (filters.min_price !== undefined) {
        sql += ` AND products.price >= ?`;
        values.push(filters.min_price);
    }

    if (filters.max_price !== undefined) {
        sql += ` AND products.price <= ?`;
        values.push(filters.max_price);
    }

    const limit = Math.min(
        100,
        Math.max(1, Math.floor(Number(filters.limit) || 10))
    );

    const offset = Math.max(
        0,
        Math.floor(Number(filters.offset) || 0)
    );

    sql += ` ORDER BY products.created_at DESC LIMIT ? OFFSET ?`;

    values.push(limit, offset);

    const [rows] = await db.query(sql, values);

    const variantMap = await getVariantsByProductIds(
        rows.map(product => product.id)
    );

    return rows.map(product => ({
        ...product,
        variants: variantMap[product.id] || []
    }));
};


// =========================================
// GET SINGLE PRODUCT - NUMERIC ID
// =========================================

const getProductById = async (id, storeId) => {
    const [rows] = await db.execute(
        `SELECT
            products.*,
            categories.name AS category_name
         FROM products
         LEFT JOIN categories
            ON products.category_id = categories.id
            AND products.store_id = categories.store_id
         WHERE products.id = ? AND products.store_id = ?`,
        [id, storeId]
    );

    if (!rows.length) {
        return null;
    }

    const product = rows[0];
    const variantMap = await getVariantsByProductIds([product.id]);

    return {
        ...product,
        variants: variantMap[product.id] || []
    };
};


// =========================================
// GET SINGLE PRODUCT - SLUG
// =========================================

const getProductBySlug = async (slug, storeId) => {
    const [rows] = await db.execute(
        `SELECT
            products.*,
            categories.name AS category_name
         FROM products
         LEFT JOIN categories
            ON products.category_id = categories.id
            AND products.store_id = categories.store_id
         WHERE products.slug = ? AND products.store_id = ?`,
        [slug, storeId]
    );

    if (!rows.length) {
        return null;
    }

    const product = rows[0];
    const variantMap = await getVariantsByProductIds([product.id]);

    return {
        ...product,
        variants: variantMap[product.id] || []
    };
};


// =========================================
// UPDATE PRODUCT - STORE SCOPED
// =========================================


// =========================================
// UPDATE PRODUCT - STORE SCOPED
// =========================================

const updateProduct = async (
    id,
    storeId,
    categoryId,
    name,
    description,
    price,
    stock,
    imageUrl,
    variants
) => {
    const connection = await db.getConnection();

    try {
        await connection.beginTransaction();

        const [existingRows] = await connection.execute(
            `SELECT id
             FROM products
             WHERE id = ? AND store_id = ?
             FOR UPDATE`,
            [id, storeId]
        );

        if (!existingRows.length) {
            await connection.rollback();
            return { affectedRows: 0 };
        }

        const hasVariants = variants !== undefined && variants !== null;

        if (hasVariants && variants.length > 0) {
            validateVariants(variants);
        }

        await connection.execute(
            `UPDATE products
             SET category_id = ?,
                 name = ?,
                 description = ?,
                 price = ?,
                 image_url = ?
             WHERE id = ? AND store_id = ?`,
            [
                categoryId,
                name,
                description,
                price,
                imageUrl,
                id,
                storeId
            ]
        );

        let finalStock = Number(stock) || 0;

        if (hasVariants && variants.length > 0) {
            finalStock = await saveProductVariants(
                connection,
                id,
                storeId,
                variants
            );
        } else if (hasVariants && variants.length === 0) {
            // Accessories: disable old variants but preserve records.
            await connection.execute(
                `UPDATE product_variants
                 SET stock = 0
                 WHERE product_id = ? AND store_id = ?`,
                [id, storeId]
            );

            // Accessories use normal product stock.
            finalStock = Number(stock) || 0;

            await connection.execute(
                `UPDATE products
                 SET stock = ?
                 WHERE id = ? AND store_id = ?`,
                [finalStock, id, storeId]
            );
        } else {
            const [variantRows] = await connection.execute(
                `SELECT COUNT(*) AS total
                 FROM product_variants
                 WHERE product_id = ? AND store_id = ?`,
                [id, storeId]
            );

            if (Number(variantRows[0].total) > 0) {
                const [totals] = await connection.execute(
                    `SELECT COALESCE(SUM(stock), 0) AS total_stock
                     FROM product_variants
                     WHERE product_id = ? AND store_id = ?`,
                    [id, storeId]
                );

                finalStock = Number(totals[0].total_stock);

                await connection.execute(
                    `UPDATE products
                     SET stock = ?
                     WHERE id = ? AND store_id = ?`,
                    [finalStock, id, storeId]
                );
            } else {
                await connection.execute(
                    `UPDATE products
                     SET stock = ?
                     WHERE id = ? AND store_id = ?`,
                    [finalStock, id, storeId]
                );
            }
        }

        await connection.commit();

        return {
            affectedRows: 1,
            stock: finalStock
        };
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
};



// =========================================
// DELETE PRODUCT - STORE SCOPED
// =========================================

const deleteProduct = async (id, storeId) => {
    const connection = await db.getConnection();

    try {
        await connection.beginTransaction();

        await connection.execute(
            `DELETE FROM product_variants
             WHERE product_id = ? AND store_id = ?`,
            [id, storeId]
        );

        const [result] = await connection.execute(
            `DELETE FROM products
             WHERE id = ? AND store_id = ?`,
            [id, storeId]
        );

        await connection.commit();
        return result;
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
};


// =========================================
// CHECK CATEGORY BELONGS TO STORE
// =========================================

const getCategoryByIdAndStore = async (categoryId, storeId) => {
    const [rows] = await db.execute(
        `SELECT id
         FROM categories
         WHERE id = ? AND store_id = ?`,
        [categoryId, storeId]
    );

    return rows[0] || null;
};


// =========================================
// GET TOTAL PRODUCTS FOR ONE STORE
// =========================================

const getProductCountByStore = async (storeId) => {
    const [rows] = await db.execute(
        `SELECT COUNT(*) AS total_products
         FROM products
         WHERE store_id = ?`,
        [storeId]
    );

    return rows[0].total_products;
};


// =========================================
// GET TOTAL PRODUCTS ACROSS ALL STORES
// =========================================

const getTotalPlatformProductCount = async () => {
    const [rows] = await db.execute(
        `SELECT COUNT(*) AS total_products
         FROM products`
    );

    return Number(rows[0].total_products);
};


// =========================================
// PUBLIC STORE LOOKUP
// =========================================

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


// =========================================
// EXPORTS
// =========================================

module.exports = {
    createProduct,
    getAllProducts,
    getProductById,
    getProductBySlug,
    updateProduct,
    deleteProduct,
    getCategoryByIdAndStore,
    getStoreById,
    getStoreBySlug,
    getProductCountByStore,
    getTotalPlatformProductCount
};
