
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');
const {
    createUser,
    findUserByEmail,
    updateUserProfile,
    updateUserPassword
} = require('../models/userModel');

// VALIDATION HELPERS

const isValidEmail = (email) => {
    return (
        typeof email === 'string' &&
        email.length <= 150 &&
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    );
};

const isValidName = (name) => {
    return (
        typeof name === 'string' &&
        name.trim().length > 0 &&
        name.trim().length <= 100
    );
};

const isValidPassword = (password) => {
    return (
        typeof password === 'string' &&
        password.length >= 8 &&
        Buffer.byteLength(password, 'utf8') <= 72
    );
};

// REGISTER A NEW USER
const registerUser = async (req, res) => {
    try {
        const { name, email, password } = req.body || {};

        if (!isValidName(name)) {
            return res.status(400).json({
                message: 'Name must be between 1 and 100 characters'
            });
        }

        if (!isValidEmail(email)) {
            return res.status(400).json({
                message: 'Valid email is required'
            });
        }

        if (!isValidPassword(password)) {
            return res.status(400).json({
                message: 'Password must be at least 8 characters and maximum 72 bytes'
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const existingUser = await findUserByEmail(normalizedEmail);

        if (existingUser) {
            return res.status(409).json({
                message: 'Email already registered'
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        await createUser(
            name.trim(),
            normalizedEmail,
            hashedPassword
        );

        return res.status(201).json({
            message: 'User registered successfully'
        });

    } catch (error) {
        console.error('Registration error:', error);

        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                message: 'Email already registered'
            });
        }

        return res.status(500).json({
            message: 'Server error during registration'
        });
    }
};


// LOGIN AN EXISTING USER
const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body || {};

        if (
            !isValidEmail(email) ||
            typeof password !== 'string' ||
            password.length === 0 ||
            Buffer.byteLength(password, 'utf8') > 72
        ) {
            return res.status(400).json({
                message: 'Valid email and password are required'
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const user = await findUserByEmail(normalizedEmail);

        if (!user) {
            return res.status(401).json({
                message: 'Invalid email or password'
            });
        }

        const isPasswordValid = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                message: 'Invalid email or password'
            });
        }

        if (!process.env.JWT_SECRET) {
            console.error('JWT_SECRET is missing');

            return res.status(500).json({
                message: 'Authentication configuration error'
            });
        }

        const token = jwt.sign(
            {
                id: user.id,
                email: user.email
            },
            process.env.JWT_SECRET,
            {
                expiresIn: '7d',
                algorithm: 'HS256'
            }
        );

        return res.status(200).json({
            message: 'Login successful',
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error('Login error:', error);

        return res.status(500).json({
            message: 'Server error during login'
        });
    }
};


const getUserProfile = async (req, res) => {
    try {
        if (
            !req.user ||
            !Number.isSafeInteger(Number(req.user.id)) ||
            Number(req.user.id) <= 0
        ) {
            return res.status(401).json({
                message: 'Authentication required',
            });
        }

        const [rows] = await db.execute(
            `SELECT id, name, email
             FROM users
             WHERE id = ?`,
            [Number(req.user.id)]
        );

        if (rows.length === 0) {
            return res.status(404).json({
                message: 'User not found',
            });
        }

        return res.status(200).json({
            message: 'Profile fetched successfully',
            user: rows[0],
        });

    } catch (error) {
        console.error('Profile error:', error);

        return res.status(500).json({
            message: 'Server error while fetching profile',
        });
    }
};

const updateProfile = async (req, res) => {
    try {
        const { name, email } = req.body || {};
        const userId = req.user.id;

        if (!isValidName(name)) {
            return res.status(400).json({
                message: 'Name must be between 1 and 100 characters'
            });
        }

        if (!isValidEmail(email)) {
            return res.status(400).json({
                message: 'Please enter a valid email'
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        await updateUserProfile(
            userId,
            name.trim(),
            normalizedEmail
        );

        res.status(200).json({
            message: 'Profile updated successfully'
        });

    } catch (error) {
        console.error('Update profile error:', error);

        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                message: 'Email already exists'
            });
        }

        res.status(500).json({
            message: 'Server error while updating profile'
        });
    }
};
const changePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body || {};
        const userId = req.user.id;

        if (
            typeof currentPassword !== 'string' ||
            currentPassword.length === 0 ||
            Buffer.byteLength(currentPassword, 'utf8') > 72
        ) {
            return res.status(400).json({
                message: 'Valid current password is required'
            });
        }

        if (!isValidPassword(newPassword)) {
            return res.status(400).json({
                message: 'New password must be at least 8 characters and within the allowed length'
            });
        }

        const [rows] = await db.execute(
            'SELECT password FROM users WHERE id = ?',
            [userId]
        );

        if (rows.length === 0) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        const isMatch = await bcrypt.compare(
            currentPassword,
            rows[0].password
        );

        if (!isMatch) {
            return res.status(400).json({
                message: 'Current password is incorrect'
            });
        }

        const isSamePassword = await bcrypt.compare(
            newPassword,
            rows[0].password
        );

        if (isSamePassword) {
            return res.status(400).json({
                message: 'New password must be different from current password'
            });
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);

        await updateUserPassword(userId, hashedPassword);

        res.status(200).json({
            message: 'Password changed successfully'
        });

    } catch (error) {
        console.error('Change password error:', error);

        res.status(500).json({
            message: 'Server error while changing password'
        });
    }
};

// EXPORT FUNCTIONS
module.exports = {
    registerUser,
    loginUser,
    getUserProfile,
    updateProfile,
    changePassword
};