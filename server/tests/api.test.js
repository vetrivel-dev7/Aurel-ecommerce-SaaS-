const request = require('supertest');
const app = require('../index');
const db = require('../config/db');
const jwt = require('jsonwebtoken');



describe('NOVA API Tests', () => {

    test('GET / should return API running message', async () => {
        const response = await request(app).get('/');

        expect(response.statusCode).toBe(200);
        expect(response.text).toBe('NOVA API is running!');
    });

    test('POST /api/users/login should reject missing password', async () => {
        const response = await request(app)
            .post('/api/users/login')
            .send({
                email: 'customer@example.com',
                password: ''
            });

        expect(response.statusCode).toBe(400);
        expect(response.body).toHaveProperty('message');
    });

    test('POST /api/users/login should reject invalid email', async () => {
        const response = await request(app)
            .post('/api/users/login')
            .send({
                email: 'invalid-email',
                password: 'TestPassword123'
            });

        expect(response.statusCode).toBe(400);
        expect(response.body).toHaveProperty('message');
    });

    test('GET /api/users/profile should reject requests without token', async () => {
        const response = await request(app)
            .get('/api/users/profile');

        expect(response.statusCode).toBe(401);
        expect(response.body).toHaveProperty('message');
    });

    test('GET /api/users/profile should reject invalid token', async () => {
        const response = await request(app)
            .get('/api/users/profile')
            .set('Authorization', 'Bearer invalid.token.here');

        expect(response.statusCode).toBe(401);
        expect(response.body).toHaveProperty('message');
    });

    test('POST /api/categories should reject empty category data', async () => {
        const response = await request(app)
            .post('/api/categories')
            .send({});

        expect(response.statusCode).toBe(401);
        expect(response.body).toHaveProperty('message');
    });

    test('GET /api/categories should return categories', async () => {
        const response = await request(app)
            .get('/api/categories');

        expect(response.statusCode).toBe(200);
    });

    test('GET /api/products should return products', async () => {
        const response = await request(app)
            .get('/api/products');

        expect(response.statusCode).toBe(200);
        expect(response.body).toHaveProperty('products');
    });

    test('GET /api/cart should reject requests without token', async () => {
        const response = await request(app)
            .get('/api/cart');

        expect(response.statusCode).toBe(401);
        expect(response.body).toHaveProperty('message');
    });

    test('GET /api/wishlist should reject requests without token', async () => {
        const response = await request(app)
            .get('/api/wishlist');

        expect(response.statusCode).toBe(401);
        expect(response.body).toHaveProperty('message');
    });

    test('GET /api/addresses should reject requests without token', async () => {
        const response = await request(app)
            .get('/api/addresses');

        expect(response.statusCode).toBe(401);
        expect(response.body).toHaveProperty('message');
    });

    test('GET /api/orders should reject requests without token', async () => {
        const response = await request(app)
            .get('/api/orders');

        expect(response.statusCode).toBe(401);
        expect(response.body).toHaveProperty('message');
    });

    test('POST /api/addresses should reject invalid address data', async () => {
        const response = await request(app)
            .post('/api/addresses');

        expect(response.statusCode).toBe(401);
        expect(response.body).toHaveProperty('message');
    });

    test('POST /api/addresses should reject empty address data', async () => {
        const token = jwt.sign(
            {
                id: 999999,
                email: 'test@example.com'
            },
            process.env.JWT_SECRET,
            {
                expiresIn: '5m',
                algorithm: 'HS256'
            }
        );

        const response = await request(app)
            .post('/api/addresses')
            .set('Authorization', `Bearer ${token}`)
            .send({});

        expect(response.statusCode).toBe(400);
        expect(response.body).toHaveProperty('message');
    });

    test('POST /api/orders should reject empty order data', async () => {
        const token = jwt.sign(
            {
                id: 999999,
                email: 'test@example.com'
            },
            process.env.JWT_SECRET,
            {
                expiresIn: '5m',
                algorithm: 'HS256'
            }
        );

        const response = await request(app)
            .post('/api/orders')
            .set('Authorization', `Bearer ${token}`)
            .send({});

        expect(response.statusCode).toBe(400);
        expect(response.body).toHaveProperty('message');
    });

    test('GET /api/products/abc should reject invalid product ID', async () => {
        const response = await request(app)
            .get('/api/products/abc');

        expect(response.statusCode).toBe(400);
        expect(response.body).toHaveProperty('message');
    });

    test('GET /api/products/999999 should return 404 for missing product', async () => {
        const response = await request(app)
            .get('/api/products/999999');

        expect(response.statusCode).toBe(404);
        expect(response.body).toHaveProperty('message');
    });

    test('PUT /api/categories/abc should reject invalid category ID', async () => {
        const response = await request(app)
            .put('/api/categories/abc');

        expect(response.statusCode).toBe(401);
        expect(response.body).toHaveProperty('message');
    });

    test('DELETE /api/wishlist/abc should reject invalid product ID', async () => {
        const response = await request(app)
            .delete('/api/wishlist/abc');

        expect(response.statusCode).toBe(401);
        expect(response.body).toHaveProperty('message');
    });

    test('DELETE /api/cart/abc should reject invalid product ID', async () => {
        const response = await request(app)
            .delete('/api/cart/abc');

        expect(response.statusCode).toBe(401);
        expect(response.body).toHaveProperty('message');
    });

    test('POST /api/cart should reject missing product ID', async () => {
        const token = jwt.sign(
            {
                id: 999999,
                email: 'test@example.com'
            },
            process.env.JWT_SECRET,
            {
                expiresIn: '5m',
                algorithm: 'HS256'
            }
        );

        const response = await request(app)
            .post('/api/cart')
            .set('Authorization', `Bearer ${token}`)
            .send({});

        expect(response.statusCode).toBe(400);
        expect(response.body).toHaveProperty('message');
    });

    test('PUT /api/cart should reject invalid quantity', async () => {
        const token = jwt.sign(
            {
                id: 999999,
                email: 'test@example.com'
            },
            process.env.JWT_SECRET,
            {
                expiresIn: '5m',
                algorithm: 'HS256'
            }
        );

        const response = await request(app)
            .put('/api/cart')
            .set('Authorization', `Bearer ${token}`)
            .send({
                product_id: 1,
                quantity: -5
            });

        expect(response.statusCode).toBe(400);
        expect(response.body).toHaveProperty('message');
    });

    test('POST /api/wishlist should reject missing product ID', async () => {
        const token = jwt.sign(
            {
                id: 999999,
                email: 'test@example.com'
            },
            process.env.JWT_SECRET,
            {
                expiresIn: '5m',
                algorithm: 'HS256'
            }
        );

        const response = await request(app)
            .post('/api/wishlist')
            .set('Authorization', `Bearer ${token}`)
            .send({});

        expect(response.statusCode).toBe(400);
        expect(response.body).toHaveProperty('message');
    });

    test('GET /api/orders/abc should reject invalid order ID', async () => {
        const token = jwt.sign(
            {
                id: 999999,
                email: 'test@example.com'
            },
            process.env.JWT_SECRET,
            {
                expiresIn: '5m',
                algorithm: 'HS256'
            }
        );

        const response = await request(app)
            .get('/api/orders/abc')
            .set('Authorization', `Bearer ${token}`);

        expect(response.statusCode).toBe(400);
        expect(response.body).toHaveProperty('message');
    });

    test('DELETE /api/addresses/abc should reject invalid address ID', async () => {
        const token = jwt.sign(
            {
                id: 999999,
                email: 'test@example.com'
            },
            process.env.JWT_SECRET,
            {
                expiresIn: '5m',
                algorithm: 'HS256'
            }
        );

        const response = await request(app)
            .delete('/api/addresses/abc')
            .set('Authorization', `Bearer ${token}`);

        expect(response.statusCode).toBe(400);
        expect(response.body).toHaveProperty('message');
    });

    test('POST /api/users/login should reject malformed JSON', async () => {
        const response = await request(app)
            .post('/api/users/login')
            .set('Content-Type', 'application/json')
            .send('{"email":');

        expect(response.statusCode).toBe(400);
        expect(response.body.message).toBe('Invalid JSON format');
    });

    test('POST /api/products/upload-image should reject requests without token', async () => {
        const response = await request(app)
            .post('/api/products/upload-image');

        expect(response.statusCode).toBe(401);
        expect(response.body).toHaveProperty('message');
    });

    test('POST /api/products/upload-image should reject invalid file format', async () => {
        const [admins] = await db.execute(
            "SELECT id, email FROM users WHERE role = 'admin' LIMIT 1"
        );

        expect(admins.length).toBeGreaterThan(0);

        const token = jwt.sign(
            {
                id: admins[0].id,
                email: admins[0].email
            },
            process.env.JWT_SECRET,
            {
                expiresIn: '5m',
                algorithm: 'HS256'
            }
        );

        const response = await request(app)
            .post('/api/products/upload-image')
            .set('Authorization', `Bearer ${token}`)
            .attach('image', Buffer.from('test file content'), {
                filename: 'test.txt',
                contentType: 'text/plain'
            });

        expect(response.statusCode).toBe(400);
        expect(response.body.message).toBe(
            'Only JPG, PNG and WEBP images are allowed'
        );
    });

    afterAll(async () => {
        await db.end();
    });

});