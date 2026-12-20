
const express = require('express');

const router = express.Router();

const cartController = require('../controllers/cartController');
const authMiddleware = require('../middleware/authMiddleware');

// Add product to cart
router.post(
    '/',
    authMiddleware,
    cartController.addProductToCart
);

// Get selected store cart
router.get(
    '/',
    authMiddleware,
    cartController.getUserCart
);

// Update cart quantity
router.put(
    '/',
    authMiddleware,
    cartController.updateUserCart
);

// Remove product from selected store cart
router.delete(
    '/:product_id',
    authMiddleware,
    cartController.removeCartProduct
);

// Clear selected store cart
router.delete(
    '/',
    authMiddleware,
    cartController.clearUserCart
);

module.exports = router;
