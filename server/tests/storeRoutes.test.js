jest.mock('../config/db', () => ({
    execute: jest.fn(),
    getConnection: jest.fn(),
}));

const request = require('supertest');
const jwt = require('jsonwebtoken');
const db = require('../config/db');
const app = require('../index');

const signToken = (payload) => {
    const secret = process.env.JWT_SECRET || 'test-jwt-secret';
    process.env.JWT_SECRET = secret;
    return jwt.sign(payload, secret, { expiresIn: '1h', algorithm: 'HS256' });
};

describe('GET /api/stores/my-store', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    test('rejects requests without authentication token (401)', async () => {
        const res = await request(app).get('/api/stores/my-store');

        expect(res.statusCode).toBe(401);
        expect(res.body).toHaveProperty('message');
        expect(db.execute).not.toHaveBeenCalled();
    });

    test('rejects requests with invalid token (401)', async () => {
        const res = await request(app)
            .get('/api/stores/my-store')
            .set('Authorization', 'Bearer invalid.token.value');

        expect(res.statusCode).toBe(401);
        expect(db.execute).not.toHaveBeenCalled();
    });

    test('rejects authenticated user who does not own any store (403)', async () => {
        db.execute.mockResolvedValueOnce([[]]);
        const token = signToken({ id: 2, email: 'customer@example.com' });

        const res = await request(app)
            .get('/api/stores/my-store')
            .set('Authorization', `Bearer ${token}`);

        expect(res.statusCode).toBe(403);
        expect(res.body).toHaveProperty('message');
    });

    test('rejects client-supplied store_id belonging to another user (403)', async () => {
        db.execute.mockResolvedValueOnce([[
            { id: 2, owner_id: 99, store_name: 'Other Store', slug: 'other-store' },
        ]]);
        const token = signToken({ id: 1, email: 'admin@aurel.com' });

        const res = await request(app)
            .get('/api/stores/my-store?store_id=2')
            .set('Authorization', `Bearer ${token}`);

        expect(res.statusCode).toBe(403);
        expect(res.body).toEqual({
            message: 'Access denied. You do not own this store.',
        });
    });

    test('returns verified store details for owner and ignores client-supplied owner_id (200)', async () => {
        const middlewareStore = {
            id: 1,
            owner_id: 1,
            store_name: 'AUREL',
            slug: 'aurel',
        };
        const fullStore = {
            id: 1,
            owner_id: 1,
            store_name: 'AUREL',
            slug: 'aurel',
            description: 'AUREL Premium Store',
            logo_url: null,
            contact_email: 'vetrivel.dev7@gmail.com',
            contact_phone: null,
            created_at: '2026-12-10T16:22:49.000Z',
        };

        db.execute
            .mockResolvedValueOnce([[middlewareStore]])
            .mockResolvedValueOnce([[fullStore]]);

        const token = signToken({ id: 1, email: 'vetrivel.dev7@gmail.com' });

        const res = await request(app)
            .get('/api/stores/my-store?owner_id=999')
            .set('Authorization', `Bearer ${token}`);

        expect(res.statusCode).toBe(200);
        expect(res.body).toEqual({
            message: 'Store details fetched successfully',
            store: fullStore,
        });
        expect(db.execute).toHaveBeenNthCalledWith(
            1,
            expect.stringContaining('WHERE owner_id = ?'),
            [1]
        );
        expect(db.execute).toHaveBeenNthCalledWith(
            2,
            expect.stringContaining('WHERE id = ? AND owner_id = ?'),
            [1, 1]
        );
    });

    test('returns 500 when database query fails', async () => {
        const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
        db.execute.mockRejectedValueOnce(new Error('DB failure'));

        const token = signToken({ id: 1, email: 'vetrivel.dev7@gmail.com' });

        const res = await request(app)
            .get('/api/stores/my-store')
            .set('Authorization', `Bearer ${token}`);

        expect(res.statusCode).toBe(500);
        consoleSpy.mockRestore();
    });
});

describe('POST /api/stores', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    test('rejects unauthenticated requests (401)', async () => {
        const res = await request(app)
            .post('/api/stores')
            .send({ store_name: 'Lumen', slug: 'lumen' });

        expect(res.statusCode).toBe(401);
        expect(db.execute).not.toHaveBeenCalled();
    });

    test('rejects missing or invalid store_name (400)', async () => {
        const token = signToken({ id: 2, email: 'user@example.com' });

        const res = await request(app)
            .post('/api/stores')
            .set('Authorization', `Bearer ${token}`)
            .send({ store_name: '   ', slug: 'lumen' });

        expect(res.statusCode).toBe(400);
        expect(db.execute).not.toHaveBeenCalled();
    });

    test('rejects invalid slug format (400)', async () => {
        const token = signToken({ id: 2, email: 'user@example.com' });

        const res = await request(app)
            .post('/api/stores')
            .set('Authorization', `Bearer ${token}`)
            .send({ store_name: 'Lumen', slug: 'invalid slug!' });

        expect(res.statusCode).toBe(400);
        expect(db.execute).not.toHaveBeenCalled();
    });

    test('rejects invalid contact_email (400)', async () => {
        const token = signToken({ id: 2, email: 'user@example.com' });

        const res = await request(app)
            .post('/api/stores')
            .set('Authorization', `Bearer ${token}`)
            .send({
                store_name: 'Lumen',
                slug: 'lumen',
                contact_email: 'not-an-email',
            });

        expect(res.statusCode).toBe(400);
        expect(db.execute).not.toHaveBeenCalled();
    });

    test('returns 409 on duplicate slug (ER_DUP_ENTRY)', async () => {
        const dupError = new Error('Duplicate entry');
        dupError.code = 'ER_DUP_ENTRY';
        db.execute.mockRejectedValueOnce(dupError);

        const token = signToken({ id: 2, email: 'user@example.com' });

        const res = await request(app)
            .post('/api/stores')
            .set('Authorization', `Bearer ${token}`)
            .send({ store_name: 'AUREL Clone', slug: 'aurel' });

        expect(res.statusCode).toBe(409);
        expect(res.body).toEqual({ message: 'Store slug already exists' });
    });

    test('creates store with req.user.id as owner_id and ignores injected owner_id/id/role (201)', async () => {
        db.execute.mockResolvedValueOnce([{ insertId: 2 }]);
        const token = signToken({ id: 3, email: 'owner@example.com' });

        const res = await request(app)
            .post('/api/stores')
            .set('Authorization', `Bearer ${token}`)
            .send({
                id: 999,
                owner_id: 1,
                role: 'admin',
                store_name: '  Lumen Studio  ',
                slug: '  LUMEN-Studio  ',
                description: '  Minimalist goods  ',
                contact_email: '  Hello@Lumen.Example  ',
                contact_phone: ' +1234567890 ',
            });

        expect(res.statusCode).toBe(201);
        expect(res.body).toEqual({
            message: 'Store created successfully',
            store: {
                id: 2,
                owner_id: 3,
                store_name: 'Lumen Studio',
                slug: 'lumen-studio',
                description: 'Minimalist goods',
                logo_url: null,
                contact_email: 'hello@lumen.example',
                contact_phone: '+1234567890',
            },
        });
        expect(db.execute).toHaveBeenCalledWith(
            expect.stringContaining('INSERT INTO stores'),
            [
                3,
                'Lumen Studio',
                'lumen-studio',
                'Minimalist goods',
                null,
                'hello@lumen.example',
                '+1234567890',
            ]
        );
    });
});

describe('PUT /api/stores/:storeId', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    test('rejects unauthenticated requests (401)', async () => {
        const res = await request(app)
            .put('/api/stores/1')
            .send({ store_name: 'Updated Name' });

        expect(res.statusCode).toBe(401);
        expect(db.execute).not.toHaveBeenCalled();
    });

    test('rejects non-owner user (403)', async () => {
        db.execute.mockResolvedValueOnce([[
            { id: 1, owner_id: 1, store_name: 'AUREL', slug: 'aurel' },
        ]]);
        const token = signToken({ id: 2, email: 'other@example.com' });

        const res = await request(app)
            .put('/api/stores/1')
            .set('Authorization', `Bearer ${token}`)
            .send({ store_name: 'Hijacked' });

        expect(res.statusCode).toBe(403);
        expect(res.body).toEqual({
            message: 'Access denied. You do not own this store.',
        });
    });

    test('rejects invalid input such as malformed slug (400)', async () => {
        db.execute
            .mockResolvedValueOnce([[
                { id: 1, owner_id: 1, store_name: 'AUREL', slug: 'aurel' },
            ]])
            .mockResolvedValueOnce([[
                {
                    id: 1,
                    owner_id: 1,
                    store_name: 'AUREL',
                    slug: 'aurel',
                    description: 'AUREL Premium Store',
                    logo_url: null,
                    contact_email: 'vetrivel.dev7@gmail.com',
                    contact_phone: null,
                },
            ]]);

        const token = signToken({ id: 1, email: 'vetrivel.dev7@gmail.com' });

        const res = await request(app)
            .put('/api/stores/1')
            .set('Authorization', `Bearer ${token}`)
            .send({ slug: 'Invalid Slug!' });

        expect(res.statusCode).toBe(400);
        expect(db.execute).toHaveBeenCalledTimes(2);
    });

    test('returns 409 on duplicate slug (ER_DUP_ENTRY)', async () => {
        const dupError = new Error('Duplicate entry');
        dupError.code = 'ER_DUP_ENTRY';

        db.execute
            .mockResolvedValueOnce([[
                { id: 2, owner_id: 3, store_name: 'Lumen', slug: 'lumen' },
            ]])
            .mockResolvedValueOnce([[
                {
                    id: 2,
                    owner_id: 3,
                    store_name: 'Lumen',
                    slug: 'lumen',
                    description: null,
                    logo_url: null,
                    contact_email: null,
                    contact_phone: null,
                },
            ]])
            .mockRejectedValueOnce(dupError);

        const token = signToken({ id: 3, email: 'owner@example.com' });

        const res = await request(app)
            .put('/api/stores/2')
            .set('Authorization', `Bearer ${token}`)
            .send({ slug: 'aurel' });

        expect(res.statusCode).toBe(409);
        expect(res.body).toEqual({ message: 'Store slug already exists' });
    });

    test('updates store for verified owner and ignores injected id/owner_id/role (200)', async () => {
        const existingStore = {
            id: 2,
            owner_id: 3,
            store_name: 'Lumen',
            slug: 'lumen',
            description: 'Old description',
            logo_url: null,
            contact_email: 'old@lumen.example',
            contact_phone: null,
            created_at: '2026-12-11T00:00:00.000Z',
        };
        const updatedStore = {
            id: 2,
            owner_id: 3,
            store_name: 'Lumen Studio',
            slug: 'lumen-studio',
            description: 'Updated description',
            logo_url: 'https://cdn.example.com/logo.png',
            contact_email: 'new@lumen.example',
            contact_phone: '+1234567890',
            created_at: '2026-12-11T00:00:00.000Z',
        };

        db.execute
            .mockResolvedValueOnce([[{ id: 2, owner_id: 3, store_name: 'Lumen', slug: 'lumen' }]])
            .mockResolvedValueOnce([[existingStore]])
            .mockResolvedValueOnce([{ affectedRows: 1 }])
            .mockResolvedValueOnce([[updatedStore]]);

        const token = signToken({ id: 3, email: 'owner@example.com' });

        const res = await request(app)
            .put('/api/stores/2')
            .set('Authorization', `Bearer ${token}`)
            .send({
                id: 999,
                owner_id: 1,
                role: 'admin',
                store_name: '  Lumen Studio  ',
                slug: '  LUMEN-Studio  ',
                description: '  Updated description  ',
                logo_url: ' https://cdn.example.com/logo.png ',
                contact_email: '  NEW@Lumen.Example  ',
                contact_phone: ' +1234567890 ',
            });

        expect(res.statusCode).toBe(200);
        expect(res.body).toEqual({
            message: 'Store updated successfully',
            store: updatedStore,
        });
        expect(db.execute).toHaveBeenNthCalledWith(
            3,
            expect.stringContaining('UPDATE stores'),
            [
                'Lumen Studio',
                'lumen-studio',
                'Updated description',
                'https://cdn.example.com/logo.png',
                'new@lumen.example',
                '+1234567890',
                2,
                3,
            ]
        );
    });
});

describe('DELETE /api/stores/:storeId', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    test('rejects unauthenticated requests (401)', async () => {
        const res = await request(app).delete('/api/stores/2');

        expect(res.statusCode).toBe(401);
        expect(db.execute).not.toHaveBeenCalled();
    });

    test('rejects non-owner user (403)', async () => {
        db.execute.mockResolvedValueOnce([[
            { id: 2, owner_id: 3, store_name: 'Lumen', slug: 'lumen' },
        ]]);
        const token = signToken({ id: 4, email: 'other@example.com' });

        const res = await request(app)
            .delete('/api/stores/2')
            .set('Authorization', `Bearer ${token}`);

        expect(res.statusCode).toBe(403);
        expect(res.body).toEqual({
            message: 'Access denied. You do not own this store.',
        });
    });

    test('protects AUREL store (id = 1) even when requested by its owner (403)', async () => {
        db.execute.mockResolvedValueOnce([[
            { id: 1, owner_id: 1, store_name: 'AUREL', slug: 'aurel' },
        ]]);
        const token = signToken({ id: 1, email: 'vetrivel.dev7@gmail.com' });

        const res = await request(app)
            .delete('/api/stores/1')
            .set('Authorization', `Bearer ${token}`);

        expect(res.statusCode).toBe(403);
        expect(res.body).toEqual({
            message: 'The primary AUREL store cannot be deleted',
        });
        expect(db.execute).toHaveBeenCalledTimes(1);
    });

    test('returns 409 when dependent records prevent deletion (ER_ROW_IS_REFERENCED_2)', async () => {
        const fkError = new Error('Cannot delete or update a parent row');
        fkError.code = 'ER_ROW_IS_REFERENCED_2';

        db.execute
            .mockResolvedValueOnce([[
                { id: 2, owner_id: 3, store_name: 'Lumen', slug: 'lumen' },
            ]])
            .mockRejectedValueOnce(fkError);

        const token = signToken({ id: 3, email: 'owner@example.com' });

        const res = await request(app)
            .delete('/api/stores/2')
            .set('Authorization', `Bearer ${token}`);

        expect(res.statusCode).toBe(409);
        expect(res.body).toEqual({
            message: 'Cannot delete store because it has existing categories, products, or orders',
        });
    });

    test('deletes store owned by authenticated user when no blocking dependencies exist (200)', async () => {
        db.execute
            .mockResolvedValueOnce([[
                { id: 2, owner_id: 3, store_name: 'Lumen', slug: 'lumen' },
            ]])
            .mockResolvedValueOnce([{ affectedRows: 1 }]);

        const token = signToken({ id: 3, email: 'owner@example.com' });

        const res = await request(app)
            .delete('/api/stores/2')
            .set('Authorization', `Bearer ${token}`);

        expect(res.statusCode).toBe(200);
        expect(res.body).toEqual({
            message: 'Store deleted successfully',
        });
        expect(db.execute).toHaveBeenNthCalledWith(
            2,
            expect.stringContaining('DELETE FROM stores'),
            [2, 3]
        );
    });
});

describe('GET /api/stores/my-stores', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    test('rejects unauthenticated requests (401)', async () => {
        const res = await request(app).get('/api/stores/my-stores');

        expect(res.statusCode).toBe(401);
        expect(db.execute).not.toHaveBeenCalled();
    });

    test('returns all stores owned by authenticated user when owning multiple stores (200)', async () => {
        const ownedStores = [
            {
                id: 1,
                owner_id: 1,
                store_name: 'AUREL',
                slug: 'aurel',
                description: 'AUREL Premium Store',
                logo_url: null,
                contact_email: 'vetrivel.dev7@gmail.com',
                contact_phone: null,
                created_at: '2026-12-10T16:22:49.000Z',
            },
            {
                id: 2,
                owner_id: 1,
                store_name: 'Lumen',
                slug: 'lumen',
                description: null,
                logo_url: null,
                contact_email: null,
                contact_phone: null,
                created_at: '2026-12-11T00:00:00.000Z',
            },
        ];

        db.execute.mockResolvedValueOnce([ownedStores]);
        const token = signToken({ id: 1, email: 'vetrivel.dev7@gmail.com' });

        const res = await request(app)
            .get('/api/stores/my-stores')
            .set('Authorization', `Bearer ${token}`);

        expect(res.statusCode).toBe(200);
        expect(res.body).toEqual({
            message: 'Stores fetched successfully',
            count: 2,
            stores: ownedStores,
        });
        expect(db.execute).toHaveBeenCalledWith(
            expect.stringContaining('WHERE owner_id = ?'),
            [1]
        );
    });

    test('returns single owned store (200)', async () => {
        const singleStore = [
            {
                id: 3,
                owner_id: 5,
                store_name: 'Solace',
                slug: 'solace',
                description: null,
                logo_url: null,
                contact_email: null,
                contact_phone: null,
                created_at: '2026-12-11T00:00:00.000Z',
            },
        ];

        db.execute.mockResolvedValueOnce([singleStore]);
        const token = signToken({ id: 5, email: 'solace@example.com' });

        const res = await request(app)
            .get('/api/stores/my-stores')
            .set('Authorization', `Bearer ${token}`);

        expect(res.statusCode).toBe(200);
        expect(res.body).toEqual({
            message: 'Stores fetched successfully',
            count: 1,
            stores: singleStore,
        });
    });

    test('returns empty array with HTTP 200 when user owns zero stores', async () => {
        db.execute.mockResolvedValueOnce([[]]);
        const token = signToken({ id: 9, email: 'nostore@example.com' });

        const res = await request(app)
            .get('/api/stores/my-stores')
            .set('Authorization', `Bearer ${token}`);

        expect(res.statusCode).toBe(200);
        expect(res.body).toEqual({
            message: 'Stores fetched successfully',
            count: 0,
            stores: [],
        });
    });

    test('ignores injected owner_id in query and queries strictly by req.user.id (200)', async () => {
        db.execute.mockResolvedValueOnce([[]]);
        const token = signToken({ id: 4, email: 'user4@example.com' });

        const res = await request(app)
            .get('/api/stores/my-stores?owner_id=1')
            .set('Authorization', `Bearer ${token}`);

        expect(res.statusCode).toBe(200);
        expect(db.execute).toHaveBeenCalledWith(
            expect.stringContaining('WHERE owner_id = ?'),
            [4]
        );
    });
});
