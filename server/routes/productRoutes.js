
const express = require('express');
const router = express.Router();

const productController = require('../controllers/productController');
const upload = require('../middleware/uploadMiddleware');

const authMiddleware = require('../middleware/authMiddleware');
const storeOwnerMiddleware = require('../middleware/storeOwnerMiddleware');

// IMAGE UPLOAD - STORE OWNER ONLY
// For multiple stores, pass store_id as query parameter.
router.post(
    '/upload-image',
    authMiddleware,
    storeOwnerMiddleware,
    upload.single('image'),
    productController.uploadProductImage
);

// CREATE PRODUCT - STORE OWNER ONLY
router.post(
    '/',
    authMiddleware,
    storeOwnerMiddleware,
    productController.addProduct
);

// GET ALL PRODUCTS - PUBLIC
router.get('/', productController.getProducts);

// GET STORE OWNER PRODUCTS
router.get(
    '/admin',
    authMiddleware,
    storeOwnerMiddleware,
    productController.getAdminProducts
);

// GET SINGLE PRODUCT - PUBLIC
router.get('/:id', productController.getSingleProduct);

// UPDATE PRODUCT - STORE OWNER ONLY
router.put(
    '/:id',
    authMiddleware,
    storeOwnerMiddleware,
    productController.editProduct
);

// DELETE PRODUCT - STORE OWNER ONLY
router.delete(
    '/:id',
    authMiddleware,
    storeOwnerMiddleware,
    productController.removeProduct
);

module.exports = router;
