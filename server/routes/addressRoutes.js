const express = require('express');

const router = express.Router();

const addressController = require('../controllers/addressController');
const authMiddleware = require('../middleware/authMiddleware');

// ADD ADDRESS
router.post(
    '/',
    authMiddleware,
    addressController.addUserAddress
);

// GET USER ADDRESSES
router.get(
    '/',
    authMiddleware,
    addressController.getUserAddresses
);

// UPDATE ADDRESS
router.put(
    '/:id',
    authMiddleware,
    addressController.editUserAddress
);

// DELETE ADDRESS
router.delete(
    '/:id',
    authMiddleware,
    addressController.removeUserAddress
);

module.exports = router;