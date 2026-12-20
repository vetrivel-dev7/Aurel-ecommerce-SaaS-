
const express = require('express');

const router = express.Router();

const {
    createNewStore,
    getMyStore,
    getMyStores,
    getPublicStoreBySlug,
    updateMyStore,
    deleteMyStore,
    getMyStoreDashboard,
} = require('../controllers/storeController');

const authMiddleware = require('../middleware/authMiddleware');
const storeOwnerMiddleware = require('../middleware/storeOwnerMiddleware');

// CREATE NEW STORE
router.post(
    '/',
    authMiddleware,
    createNewStore
);

// GET ALL STORES OWNED BY AUTHENTICATED USER
router.get(
    '/my-stores',
    authMiddleware,
    getMyStores
);

// GET PUBLIC STORE BY SLUG
router.get(
    '/slug/:slug',
    getPublicStoreBySlug
);

// GET STORE OWNER DASHBOARD
router.get(
    '/my-dashboard',
    authMiddleware,
    storeOwnerMiddleware,
    getMyStoreDashboard
);

// GET AUTHENTICATED OWNER'S STORE DETAILS
router.get(
    '/my-store',
    authMiddleware,
    storeOwnerMiddleware,
    getMyStore
);

// UPDATE AUTHENTICATED OWNER'S STORE DETAILS
router.put(
    '/my-store',
    authMiddleware,
    storeOwnerMiddleware,
    updateMyStore
);

// UPDATE AUTHENTICATED OWNER'S STORE DETAILS
router.put(
    '/:storeId',
    authMiddleware,
    storeOwnerMiddleware,
    updateMyStore
);

// DELETE AUTHENTICATED OWNER'S STORE
router.delete(
    '/:storeId',
    authMiddleware,
    storeOwnerMiddleware,
    deleteMyStore
);

module.exports = router;
