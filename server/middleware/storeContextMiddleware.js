
const db = require('../config/db');

const parsePositiveId = (value) => {
    if (
        typeof value !== 'string' &&
        typeof value !== 'number'
    ) {
        return null;
    }

    const id = Number(value);

    return Number.isSafeInteger(id) && id > 0
        ? id
        : null;
};

const storeContextMiddleware = async (req, res, next) => {
    try {
        const storeIdValue = req.query.store_id ?? req.query.storeId;
        const storeSlugValue = req.query.store_slug ?? req.query.slug;

        if (
            req.query.store_id !== undefined &&
            req.query.storeId !== undefined &&
            String(req.query.store_id) !== String(req.query.storeId)
        ) {
            return res.status(400).json({
                message: 'Conflicting store IDs provided',
            });
        }

        if (
            req.query.store_slug !== undefined &&
            req.query.slug !== undefined &&
            String(req.query.store_slug) !== String(req.query.slug)
        ) {
            return res.status(400).json({
                message: 'Conflicting store slugs provided',
            });
        }

        if (storeIdValue !== undefined && storeSlugValue !== undefined) {
            return res.status(400).json({
                message: 'Provide either store ID or store slug, not both',
            });
        }

        let stores;

        if (storeIdValue !== undefined) {
            const storeId = parsePositiveId(storeIdValue);

            if (!storeId) {
                return res.status(400).json({
                    message: 'Invalid store ID',
                });
            }

            [stores] = await db.execute(
                'SELECT id, owner_id, store_name, slug FROM stores WHERE id = ? LIMIT 1',
                [storeId]
            );
        } else if (storeSlugValue !== undefined) {
            if (
                typeof storeSlugValue !== 'string' ||
                !storeSlugValue.trim() ||
                storeSlugValue.length > 100
            ) {
                return res.status(400).json({
                    message: 'Invalid store slug',
                });
            }

            [stores] = await db.execute(
                'SELECT id, owner_id, store_name, slug FROM stores WHERE slug = ? LIMIT 1',
                [storeSlugValue.trim()]
            );
        } else {
            // Existing AUREL storefront remains the default.
            [stores] = await db.execute(
                'SELECT id, owner_id, store_name, slug FROM stores WHERE id = 1 LIMIT 1'
            );
        }

        if (!stores || stores.length === 0) {
            return res.status(404).json({
                message: 'Store not found',
            });
        }

        req.store = stores[0];
        req.storeId = stores[0].id;

        next();
    } catch (error) {
        console.error('Store context middleware error:', error);

        return res.status(500).json({
            message: 'Server error while resolving store',
        });
    }
};

module.exports = storeContextMiddleware;
