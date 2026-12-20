const {
    createStore,
    getStoreByIdForOwner,
    getStoresByOwnerId,
    getStoreBySlug,
    updateStoreByIdAndOwner,
    deleteStoreByIdAndOwner,
} = require('../models/storeModel');

const {
    getProductCountByStore,
} = require('../models/productModel');


const {
    getStoreOrderStats,
} = require('../models/orderModel');

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;


const normalizeOptionalString = (value) => {
    if (value === undefined || value === null) {
        return null;
    }

    if (typeof value !== 'string') {
        return undefined;
    }

    const trimmed = value.trim();
    return trimmed === '' ? null : trimmed;
};

// CREATE NEW STORE
const createNewStore = async (req, res) => {
    try {
        const owner_id = req.user && req.user.id;

        if (!Number.isSafeInteger(owner_id) || owner_id <= 0) {
            return res.status(401).json({
                message: 'Unauthorized access',
            });
        }

        const {
            store_name,
            slug,
            description,
            logo_url,
            contact_email,
            contact_phone,
        } = req.body || {};

        if (
            typeof store_name !== 'string' ||
            !store_name.trim() ||
            store_name.trim().length > 150
        ) {
            return res.status(400).json({
                message: 'Store name must be between 1 and 150 characters',
            });
        }

        if (typeof slug !== 'string' || !slug.trim()) {
            return res.status(400).json({
                message: 'Valid store slug is required',
            });
        }

        const normalizedSlug = slug.trim().toLowerCase();

        if (normalizedSlug.length > 150 || !SLUG_REGEX.test(normalizedSlug)) {
            return res.status(400).json({
                message: 'Slug must be 1 to 150 characters and contain only lowercase letters, numbers, and hyphens',
            });
        }

        const normalizedDescription = normalizeOptionalString(description);
        if (normalizedDescription === undefined) {
            return res.status(400).json({
                message: 'Description must be text',
            });
        }

        const normalizedLogoUrl = normalizeOptionalString(logo_url);
        if (normalizedLogoUrl === undefined || (normalizedLogoUrl !== null && normalizedLogoUrl.length > 500)) {
            return res.status(400).json({
                message: 'Logo URL must be 500 characters or fewer',
            });
        }

        const normalizedEmail = normalizeOptionalString(contact_email);
        if (
            normalizedEmail === undefined ||
            (normalizedEmail !== null && (normalizedEmail.length > 150 || !EMAIL_REGEX.test(normalizedEmail)))
        ) {
            return res.status(400).json({
                message: 'Contact email must be a valid email up to 150 characters',
            });
        }

        const normalizedPhone = normalizeOptionalString(contact_phone);
        if (normalizedPhone === undefined || (normalizedPhone !== null && normalizedPhone.length > 20)) {
            return res.status(400).json({
                message: 'Contact phone must be 20 characters or fewer',
            });
        }

        const storePayload = {
            owner_id,
            store_name: store_name.trim(),
            slug: normalizedSlug,
            description: normalizedDescription,
            logo_url: normalizedLogoUrl,
            contact_email: normalizedEmail ? normalizedEmail.toLowerCase() : null,
            contact_phone: normalizedPhone,
        };

        const result = await createStore(storePayload);

        return res.status(201).json({
            message: 'Store created successfully',
            store: {
                id: result.insertId,
                ...storePayload,
            },
        });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                message: 'Store slug already exists',
            });
        }

        console.error('Create store error:', error);

        return res.status(500).json({
            message: 'Server error while creating store',
        });
    }
};

// GET AUTHENTICATED STORE OWNER'S STORE DETAILS
const getMyStore = async (req, res) => {
    try {
        if (
            !req.user ||
            !Number.isSafeInteger(req.user.id) ||
            req.user.id <= 0 ||
            !req.store ||
            !Number.isSafeInteger(req.store.id) ||
            req.store.id <= 0
        ) {
            return res.status(403).json({
                message: 'Access denied. Store ownership verification required.',
            });
        }

        const store = await getStoreByIdForOwner(req.store.id, req.user.id);

        if (!store) {
            return res.status(404).json({
                message: 'Store not found',
            });
        }

        return res.status(200).json({
            message: 'Store details fetched successfully',
            store,
        });
    } catch (error) {
        console.error('Get my store error:', error);

        return res.status(500).json({
            message: 'Server error while fetching store details',
        });
    }
};

// UPDATE AUTHENTICATED STORE OWNER'S STORE DETAILS
const updateMyStore = async (req, res) => {
    try {
        if (
            !req.user ||
            !Number.isSafeInteger(req.user.id) ||
            req.user.id <= 0 ||
            !req.store ||
            !Number.isSafeInteger(req.store.id) ||
            req.store.id <= 0
        ) {
            return res.status(403).json({
                message: 'Access denied. Store ownership verification required.',
            });
        }

        const body = req.body || {};
        const editableKeys = [
            'store_name',
            'slug',
            'description',
            'logo_url',
            'contact_email',
            'contact_phone',
        ];

        const hasEditableField = editableKeys.some((key) => body[key] !== undefined);
        if (!hasEditableField) {
            return res.status(400).json({
                message: 'At least one editable store field is required',
            });
        }

        const existingStore = await getStoreByIdForOwner(req.store.id, req.user.id);
        if (!existingStore) {
            return res.status(404).json({
                message: 'Store not found',
            });
        }

        let nextStoreName = existingStore.store_name;
        if (body.store_name !== undefined) {
            if (
                typeof body.store_name !== 'string' ||
                !body.store_name.trim() ||
                body.store_name.trim().length > 150
            ) {
                return res.status(400).json({
                    message: 'Store name must be between 1 and 150 characters',
                });
            }
            nextStoreName = body.store_name.trim();
        }

        let nextSlug = existingStore.slug;
        if (body.slug !== undefined) {
            if (typeof body.slug !== 'string' || !body.slug.trim()) {
                return res.status(400).json({
                    message: 'Valid store slug is required',
                });
            }
            const normalizedSlug = body.slug.trim().toLowerCase();
            if (normalizedSlug.length > 150 || !SLUG_REGEX.test(normalizedSlug)) {
                return res.status(400).json({
                    message: 'Slug must be 1 to 150 characters and contain only lowercase letters, numbers, and hyphens',
                });
            }
            nextSlug = normalizedSlug;
        }

        let nextDescription = existingStore.description;
        if (body.description !== undefined) {
            const normalizedDescription = normalizeOptionalString(body.description);
            if (normalizedDescription === undefined) {
                return res.status(400).json({
                    message: 'Description must be text',
                });
            }
            nextDescription = normalizedDescription;
        }

        let nextLogoUrl = existingStore.logo_url;
        if (body.logo_url !== undefined) {
            const normalizedLogoUrl = normalizeOptionalString(body.logo_url);
            if (normalizedLogoUrl === undefined || (normalizedLogoUrl !== null && normalizedLogoUrl.length > 500)) {
                return res.status(400).json({
                    message: 'Logo URL must be 500 characters or fewer',
                });
            }
            nextLogoUrl = normalizedLogoUrl;
        }

        let nextEmail = existingStore.contact_email;
        if (body.contact_email !== undefined) {
            const normalizedEmail = normalizeOptionalString(body.contact_email);
            if (
                normalizedEmail === undefined ||
                (normalizedEmail !== null && (normalizedEmail.length > 150 || !EMAIL_REGEX.test(normalizedEmail)))
            ) {
                return res.status(400).json({
                    message: 'Contact email must be a valid email up to 150 characters',
                });
            }
            nextEmail = normalizedEmail ? normalizedEmail.toLowerCase() : null;
        }

        let nextPhone = existingStore.contact_phone;
        if (body.contact_phone !== undefined) {
            const normalizedPhone = normalizeOptionalString(body.contact_phone);
            if (normalizedPhone === undefined || (normalizedPhone !== null && normalizedPhone.length > 20)) {
                return res.status(400).json({
                    message: 'Contact phone must be 20 characters or fewer',
                });
            }
            nextPhone = normalizedPhone;
        }

        const updateResult = await updateStoreByIdAndOwner(
            req.store.id,
            req.user.id,
            {
                store_name: nextStoreName,
                slug: nextSlug,
                description: nextDescription,
                logo_url: nextLogoUrl,
                contact_email: nextEmail,
                contact_phone: nextPhone,
            }
        );

        if (updateResult.affectedRows === 0) {
            return res.status(404).json({
                message: 'Store not found',
            });
        }

        const updatedStore = await getStoreByIdForOwner(req.store.id, req.user.id);

        return res.status(200).json({
            message: 'Store updated successfully',
            store: updatedStore,
        });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                message: 'Store slug already exists',
            });
        }

        console.error('Update store error:', error);

        return res.status(500).json({
            message: 'Server error while updating store',
        });
    }
};

// DELETE AUTHENTICATED STORE OWNER'S STORE
const deleteMyStore = async (req, res) => {
    try {
        if (
            !req.user ||
            !Number.isSafeInteger(req.user.id) ||
            req.user.id <= 0 ||
            !req.store ||
            !Number.isSafeInteger(req.store.id) ||
            req.store.id <= 0
        ) {
            return res.status(403).json({
                message: 'Access denied. Store ownership verification required.',
            });
        }

        if (req.store.id === 1) {
            return res.status(403).json({
                message: 'The primary AUREL store cannot be deleted',
            });
        }

        const result = await deleteStoreByIdAndOwner(req.store.id, req.user.id);

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: 'Store not found',
            });
        }

        return res.status(200).json({
            message: 'Store deleted successfully',
        });
    } catch (error) {
        if (error.code === 'ER_ROW_IS_REFERENCED_2' || error.errno === 1451) {
            return res.status(409).json({
                message: 'Cannot delete store because it has existing categories, products, or orders',
            });
        }

        console.error('Delete store error:', error);

        return res.status(500).json({
            message: 'Server error while deleting store',
        });
    }
};

// GET ALL STORES OWNED BY AUTHENTICATED USER
const getMyStores = async (req, res) => {
    try {
        const owner_id = req.user && req.user.id;

        if (!Number.isSafeInteger(owner_id) || owner_id <= 0) {
            return res.status(401).json({
                message: 'Unauthorized access',
            });
        }

        const stores = await getStoresByOwnerId(owner_id);

        return res.status(200).json({
            message: 'Stores fetched successfully',
            count: stores.length,
            stores,
        });
    } catch (error) {
        console.error('Get my stores error:', error);

        return res.status(500).json({
            message: 'Server error while fetching stores',
        });
    }
};


// GET STORE OWNER DASHBOARD STATISTICS
const getMyStoreDashboard = async (req, res) => {
    try {
        if (
            !req.user ||
            !Number.isSafeInteger(req.user.id) ||
            req.user.id <= 0 ||
            !req.store ||
            !Number.isSafeInteger(req.store.id) ||
            req.store.id <= 0 ||
            Number(req.store.owner_id) !== req.user.id
        ) {
            return res.status(403).json({
                message: 'Store ownership verification required',
            });
        }

        const storeId = req.store.id;

        const totalProducts = await getProductCountByStore(storeId);
        const orderStats = await getStoreOrderStats(storeId);

        return res.status(200).json({
            message: 'Store dashboard statistics fetched successfully',
            dashboard: {
                total_products: Number(totalProducts),
                total_orders: Number(orderStats.total_orders),
                total_sales: Number(orderStats.total_sales),
                pending_orders: Number(orderStats.pending_orders),
            },
        });
    } catch (error) {
        console.error('Store dashboard error:', error);

        return res.status(500).json({
            message: 'Failed to fetch store dashboard statistics',
        });
    }
};

const getPublicStoreBySlug = async (req, res) => {
    try {
        const { slug } = req.params;

        if (
            typeof slug !== 'string' ||
            !slug.trim() ||
            slug.length > 150
        ) {
            return res.status(400).json({
                message: 'Valid store slug is required',
            });
        }

        const store = await getStoreBySlug(slug.trim());

        if (!store) {
            return res.status(404).json({
                message: 'Store not found',
            });
        }

        return res.status(200).json({
            store,
        });
    } catch (error) {
        console.error('Get public store error:', error);

        return res.status(500).json({
            message: 'Failed to fetch store',
        });
    }
};



module.exports = {
    createNewStore,
    getMyStore,
    getMyStores,
    getPublicStoreBySlug,
    updateMyStore,
    deleteMyStore,
    getMyStoreDashboard,
};
