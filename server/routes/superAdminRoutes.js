const express = require('express');

const router = express.Router();

const {
    getSuperAdminDashboard,
    updateStoreStatus,
} = require('../controllers/superAdminController');

const authMiddleware = require('../middleware/authMiddleware');
const superAdminMiddleware = require('../middleware/superAdminMiddleware');

// SUPER ADMIN DASHBOARD
router.get(
    '/dashboard',
    authMiddleware,
    superAdminMiddleware,
    getSuperAdminDashboard
);

router.patch(
    '/stores/:storeId/status',
    authMiddleware,
    superAdminMiddleware,
    updateStoreStatus
);

module.exports = router;