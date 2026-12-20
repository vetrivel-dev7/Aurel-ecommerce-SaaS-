
const express = require('express');

const router = express.Router();

const wishlistController = require('../controllers/wishlistController');
const authMiddleware = require('../middleware/authMiddleware');

// ADD PRODUCT TO WISHLIST
router.post(
    '/',
    authMiddleware,
    wishlistController.addProductToWishlist
);

// GET SELECTED STORE WISHLIST
router.get(
    '/',
    authMiddleware,
    wishlistController.getUserWishlist
);

// REMOVE PRODUCT FROM SELECTED STORE WISHLIST
router.delete(
    '/:product_id',
    authMiddleware,
    wishlistController.removeWishlistProduct
);

// CLEAR SELECTED STORE WISHLIST
router.delete(
    '/',
    authMiddleware,
    wishlistController.clearUserWishlist
);

module.exports = router;
