
const express = require('express');

const router = express.Router();

const categoryController = require('../controllers/categoryController');
const authMiddleware = require('../middleware/authMiddleware');
const storeOwnerMiddleware = require('../middleware/storeOwnerMiddleware');

// CREATE CATEGORY - verified store owner only
router.post(
    '/',
    authMiddleware,
    storeOwnerMiddleware,
    categoryController.addCategory
);

// PUBLIC STORE-SCOPED CATEGORY LIST
// Defaults to AUREL store (ID 1) for backward compatibility.
router.get(
    '/',
    categoryController.getCategories
);

// UPDATE CATEGORY - verified store owner only
router.put(
    '/:id',
    authMiddleware,
    storeOwnerMiddleware,
    categoryController.editCategory
);

// DELETE CATEGORY - verified store owner only
router.delete(
    '/:id',
    authMiddleware,
    storeOwnerMiddleware,
    categoryController.removeCategory
);

module.exports = router;
