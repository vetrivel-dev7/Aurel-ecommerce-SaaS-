
const express = require('express');

const {
    registerUser,
    loginUser,
    getUserProfile,
    updateProfile,
    changePassword
} = require('../controllers/userController');

const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// Register API
router.post('/register', registerUser);

// Login API
router.post('/login', loginUser);

// Protected Profile API
router.get('/profile', authMiddleware, getUserProfile);

router.put('/profile', authMiddleware, updateProfile);

router.put('/change-password', authMiddleware, changePassword);

module.exports = router;
