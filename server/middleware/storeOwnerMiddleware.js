const db = require('../config/db');

const parsePositiveInt = (value) => {
    if (value === undefined || value === null) {
        return null;
    }

    if (typeof value === 'boolean' || typeof value === 'object') {
        return NaN;
    }

    const str = String(value).trim();
    if (!str) {
        return NaN;
    }

    const num = Number(str);
    if (!Number.isSafeInteger(num) || num <= 0) {
        return NaN;
    }

    return num;
};

const extractTargetStoreId = (req) => {
    const rawCandidates = [
        req.params?.storeId,
        req.params?.store_id,
        req.body?.store_id,
        req.body?.storeId,
        req.query?.store_id,
        req.query?.storeId,
    ].filter((val) => val !== undefined && val !== null);

    if (rawCandidates.length === 0) {
        return { provided: false, storeId: null };
    }

    const parsedIds = rawCandidates.map(parsePositiveInt);

    if (parsedIds.some((id) => Number.isNaN(id))) {
        return { provided: true, error: 'Invalid store ID' };
    }

    const uniqueIds = [...new Set(parsedIds)];
    if (uniqueIds.length > 1) {
        return { provided: true, error: 'Conflicting store IDs provided' };
    }

    return { provided: true, storeId: uniqueIds[0] };
};

/**
 * Verifies that the authenticated user owns the target store via `stores.owner_id`.
 * Never trusts client-supplied `store_id` as proof of authorization and does not
 * grant automatic cross-store access to `admin` users.
 */
const storeOwnerMiddleware = async (req, res, next) => {
    try {
        if (!req.user || !Number.isSafeInteger(req.user.id) || req.user.id <= 0) {
            return res.status(401).json({
                message: 'Unauthorized access',
            });
        }

        const userId = req.user.id;
        const { provided, storeId, error } = extractTargetStoreId(req);

        if (error) {
            return res.status(400).json({
                message: error,
            });
        }

        if (provided) {
            const [stores] = await db.execute(
                `SELECT id, owner_id, store_name, slug
                 FROM stores
                 WHERE id = ?`,
                [storeId]
            );

            if (stores.length === 0) {
                return res.status(404).json({
                    message: 'Store not found',
                });
            }


            if (Number(stores[0].owner_id) !== userId) {
                return res.status(403).json({
                    message: 'Access denied. You do not own this store.',
                });
            }

            req.store = {
                ...stores[0],
                id: Number(stores[0].id),
                owner_id: Number(stores[0].owner_id),
            };

            req.storeId = Number(stores[0].id);

            return next();
        }

        const [ownedStores] = await db.execute(
            `SELECT id, owner_id, store_name, slug
             FROM stores
             WHERE owner_id = ?
             ORDER BY id ASC
             LIMIT 2`,
            [userId]
        );

        if (ownedStores.length === 0) {
            return res.status(403).json({
                message: 'Access denied. Store owner privileges required.',
            });
        }

        if (ownedStores.length > 1) {
            return res.status(400).json({
                message: 'Store ID is required when managing multiple stores',
            });
        }

        req.store = ownedStores[0];
        req.storeId = ownedStores[0].id;
        return next();
    } catch (err) {
        console.error('Store owner middleware error:', err);

        return res.status(500).json({
            message: 'Server error while checking store ownership',
        });
    }
};

module.exports = storeOwnerMiddleware;
