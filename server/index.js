const express = require('express');
const cors = require('cors');
const path = require('path');


require('dotenv').config({
    path: path.join(__dirname, '.env')
});

const db = require('./config/db');

const userRoutes = require('./routes/userRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const productRoutes = require('./routes/productRoutes');
const cartRoutes = require('./routes/cartRoutes');
const wishlistRoutes = require('./routes/wishlistRoutes');
const addressRoutes = require('./routes/addressRoutes');
const orderRoutes = require('./routes/orderRoutes');
const storeRoutes = require('./routes/storeRoutes');
const superAdminRoutes = require('./routes/superAdminRoutes');

// Create Express application FIRST
const app = express();

const PORT = process.env.PORT || 5000;


const allowedOrigins = [
    'http://localhost:5173',
    'https://aurel-ecommerce-saa-s.vercel.app',
    'https://aurel-ecommerce-saa-nfye4lr7b-vetriveldev7-3135s-projects.vercel.app',
    'https://aurel-ecommerce-saa-gk7btsedk-vetriveldev7-3135s-projects.vercel.app',
];



app.use(cors({
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
            return callback(null, true);
        }

        return callback(new Error('Not allowed by CORS'));
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
}));


app.use(express.json({
    limit: '1mb'
}));

app.use(
    '/uploads',
    express.static(path.join(__dirname, 'uploads'))
);


// API Routes
app.use('/api/users', userRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/addresses', addressRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/stores', storeRoutes);
app.use('/api/super-admin', superAdminRoutes);


// Home route
app.get('/', (req, res) => {
    res.send('NOVA API is running!');
});

// GLOBAL ERROR HANDLER
app.use((err, req, res, next) => {
    console.error('Global error:', err);

    if (res.headersSent) {
        return next(err);
    }

    // Invalid JSON
    if (
        err instanceof SyntaxError &&
        err.status === 400 &&
        'body' in err
    ) {
        return res.status(400).json({
            message: 'Invalid JSON format'
        });
    }

    // Image size exceeds 5MB
    if (
        err.name === 'MulterError' &&
        err.code === 'LIMIT_FILE_SIZE'
    ) {
        return res.status(413).json({
            message: 'Image must be 5MB or smaller'
        });
    }

    // Invalid image format
    if (
        err.message ===
        'Only JPG, PNG and WEBP images are allowed'
    ) {
        return res.status(400).json({
            message: err.message
        });
    }

    return res.status(500).json({
        message: 'Internal server error'
    });
});

// Start server
if (require.main === module) {
    app.listen(PORT, async () => {
        console.log(`NOVA server running on port ${PORT}`);

        try {
            const connection = await db.getConnection();
            console.log('MySQL database connected successfully!');
            connection.release();
        } catch (error) {
            console.error('MySQL connection failed:', error);
        }
    });
}

module.exports = app;