jest.mock('../config/db', () => ({
    execute: jest.fn(),
}));

const db = require('../config/db');
const storeOwnerMiddleware = require('../middleware/storeOwnerMiddleware');

const createMockRes = () => {
    const res = {};
    res.status = jest.fn().mockReturnValue(res);
    res.json = jest.fn().mockReturnValue(res);
    return res;
};

describe('storeOwnerMiddleware', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    test('returns 401 when req.user is missing or invalid', async () => {
        const req = { params: {}, body: {}, query: {} };
        const res = createMockRes();
        const next = jest.fn();

        await storeOwnerMiddleware(req, res, next);

        expect(res.status).toHaveBeenCalledWith(401);
        expect(next).not.toHaveBeenCalled();
        expect(db.execute).not.toHaveBeenCalled();
    });

    test('returns 400 when client-supplied store_id is invalid', async () => {
        const req = {
            user: { id: 1, role: 'admin' },
            params: {},
            body: { store_id: 'abc' },
            query: {},
        };
        const res = createMockRes();
        const next = jest.fn();

        await storeOwnerMiddleware(req, res, next);

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.json).toHaveBeenCalledWith({ message: 'Invalid store ID' });
        expect(next).not.toHaveBeenCalled();
    });

    test('returns 400 when conflicting store IDs are provided', async () => {
        const req = {
            user: { id: 1, role: 'admin' },
            params: { storeId: '1' },
            body: { store_id: 2 },
            query: {},
        };
        const res = createMockRes();
        const next = jest.fn();

        await storeOwnerMiddleware(req, res, next);

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.json).toHaveBeenCalledWith({ message: 'Conflicting store IDs provided' });
        expect(next).not.toHaveBeenCalled();
    });

    test('returns 404 when target store does not exist', async () => {
        db.execute.mockResolvedValueOnce([[]]);

        const req = {
            user: { id: 1, role: 'admin' },
            params: { storeId: '999' },
            body: {},
            query: {},
        };
        const res = createMockRes();
        const next = jest.fn();

        await storeOwnerMiddleware(req, res, next);

        expect(db.execute).toHaveBeenCalledWith(
            expect.stringContaining('FROM stores'),
            [999]
        );
        expect(res.status).toHaveBeenCalledWith(404);
        expect(next).not.toHaveBeenCalled();
    });

    test('returns 403 when an admin user does not own the requested store', async () => {
        db.execute.mockResolvedValueOnce([[
            { id: 2, owner_id: 5, store_name: 'Other Store', slug: 'other-store' },
        ]]);

        const req = {
            user: { id: 1, role: 'admin' },
            params: {},
            body: { store_id: 2 },
            query: {},
        };
        const res = createMockRes();
        const next = jest.fn();

        await storeOwnerMiddleware(req, res, next);

        expect(res.status).toHaveBeenCalledWith(403);
        expect(res.json).toHaveBeenCalledWith({
            message: 'Access denied. You do not own this store.',
        });
        expect(next).not.toHaveBeenCalled();
    });

    test('calls next() and attaches DB store when user owns the requested store', async () => {
        const aurelStore = { id: 1, owner_id: 1, store_name: 'AUREL', slug: 'aurel' };
        db.execute.mockResolvedValueOnce([[aurelStore]]);

        const req = {
            user: { id: 1, role: 'admin' },
            params: { storeId: '1' },
            body: {},
            query: {},
        };
        const res = createMockRes();
        const next = jest.fn();

        await storeOwnerMiddleware(req, res, next);

        expect(next).toHaveBeenCalledTimes(1);
        expect(req.store).toEqual(aurelStore);
        expect(req.storeId).toBe(1);
    });

    test('resolves single owned store when no store_id is provided', async () => {
        const aurelStore = { id: 1, owner_id: 1, store_name: 'AUREL', slug: 'aurel' };
        db.execute.mockResolvedValueOnce([[aurelStore]]);

        const req = {
            user: { id: 1 },
            params: {},
            body: {},
            query: {},
        };
        const res = createMockRes();
        const next = jest.fn();

        await storeOwnerMiddleware(req, res, next);

        expect(db.execute).toHaveBeenCalledWith(
            expect.stringContaining('WHERE owner_id = ?'),
            [1]
        );
        expect(next).toHaveBeenCalledTimes(1);
        expect(req.storeId).toBe(1);
    });

    test('returns 403 when user owns no stores and no store_id is provided', async () => {
        db.execute.mockResolvedValueOnce([[]]);

        const req = {
            user: { id: 2, role: 'admin' },
            params: {},
            body: {},
            query: {},
        };
        const res = createMockRes();
        const next = jest.fn();

        await storeOwnerMiddleware(req, res, next);

        expect(res.status).toHaveBeenCalledWith(403);
        expect(next).not.toHaveBeenCalled();
    });

    test('returns 400 when user owns multiple stores and omits store_id', async () => {
        db.execute.mockResolvedValueOnce([[
            { id: 1, owner_id: 1, store_name: 'AUREL', slug: 'aurel' },
            { id: 2, owner_id: 1, store_name: 'Second', slug: 'second' },
        ]]);

        const req = {
            user: { id: 1 },
            params: {},
            body: {},
            query: {},
        };
        const res = createMockRes();
        const next = jest.fn();

        await storeOwnerMiddleware(req, res, next);

        expect(res.status).toHaveBeenCalledWith(400);
        expect(next).not.toHaveBeenCalled();
    });

    test('returns 500 when database query fails', async () => {
        const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
        db.execute.mockRejectedValueOnce(new Error('DB connection error'));

        const req = {
            user: { id: 1 },
            params: { storeId: '1' },
            body: {},
            query: {},
        };
        const res = createMockRes();
        const next = jest.fn();

        await storeOwnerMiddleware(req, res, next);

        expect(res.status).toHaveBeenCalledWith(500);
        expect(next).not.toHaveBeenCalled();
        consoleSpy.mockRestore();
    });
});
