
const {
    createCategory,
    getAllCategories,
    getCategoryById,
    updateCategory,
    deleteCategory,
    getStoreById,
    getStoreBySlug,
} = require('../models/categoryModel');

const parsePositiveInt = (value) => {
    if (typeof value !== 'string' && typeof value !== 'number') {
        return null;
    }

    const parsed = Number(String(value).trim());

    if (!Number.isSafeInteger(parsed) || parsed <= 0) {
        return null;
    }

    return parsed;
};

// Resolve public storefront. No selector means AUREL (store 1).
const resolvePublicStoreId = async (req) => {
    const rawId = req.query.store_id ?? req.query.storeId;
    const rawSlug = req.query.store_slug ?? req.query.slug;

    if (
        Array.isArray(rawId) ||
        Array.isArray(rawSlug) ||
        (rawId !== undefined && rawSlug !== undefined)
    ) {
        return { error: 'Provide either store_id or store_slug' };
    }

    if (rawId !== undefined) {
        const storeId = parsePositiveInt(rawId);

        if (!storeId) {
            return { error: 'Invalid store ID' };
        }

        const store = await getStoreById(storeId);

        return store
            ? { storeId: store.id }
            : { error: 'Store not found', notFound: true };
    }

    if (rawSlug !== undefined) {
        if (
            typeof rawSlug !== 'string' ||
            !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(rawSlug)
        ) {
            return { error: 'Invalid store slug' };
        }

        const store = await getStoreBySlug(rawSlug);

        return store
            ? { storeId: store.id }
            : { error: 'Store not found', notFound: true };
    }

    return { storeId: 1 };
};

// ADD CATEGORY
const addCategory = async (req, res) => {
    try {
        const { name, description } = req.body;

        if (typeof name !== 'string' || !name.trim()) {
            return res.status(400).json({
                message: 'Category name is required',
            });
        }

        if (name.trim().length > 100) {
            return res.status(400).json({
                message: 'Category name cannot exceed 100 characters',
            });
        }

        if (
            description !== undefined &&
            description !== null &&
            typeof description !== 'string'
        ) {
            return res.status(400).json({
                message: 'Invalid category description',
            });
        }

        const categoryId = await createCategory(
            req.storeId,
            name.trim(),
            description?.trim() || null
        );

        return res.status(201).json({
            message: 'Category created successfully',
            categoryId,
        });
    } catch (error) {
        console.error('Add category error:', error);

        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                message: 'Category already exists in this store',
            });
        }

        return res.status(500).json({
            message: 'Server error while creating category',
        });
    }
};

// GET CATEGORIES
const getCategories = async (req, res) => {
    try {
        const result = await resolvePublicStoreId(req);

        if (result.error) {
            return res.status(result.notFound ? 404 : 400).json({
                message: result.error,
            });
        }

        const categories = await getAllCategories(result.storeId);

        return res.status(200).json({
            message: 'Categories fetched successfully',
            categories,
        });
    } catch (error) {
        console.error('Get categories error:', error);

        return res.status(500).json({
            message: 'Server error while fetching categories',
        });
    }
};

// UPDATE CATEGORY
const editCategory = async (req, res) => {
    try {
        const categoryId = parsePositiveInt(req.params.id);

        if (!categoryId) {
            return res.status(400).json({
                message: 'Invalid category ID',
            });
        }

        const { name, description } = req.body;

        if (typeof name !== 'string' || !name.trim()) {
            return res.status(400).json({
                message: 'Category name is required',
            });
        }

        if (name.trim().length > 100) {
            return res.status(400).json({
                message: 'Category name cannot exceed 100 characters',
            });
        }

        if (
            description !== undefined &&
            description !== null &&
            typeof description !== 'string'
        ) {
            return res.status(400).json({
                message: 'Invalid category description',
            });
        }

        const existingCategory = await getCategoryById(
            categoryId,
            req.storeId
        );

        if (!existingCategory) {
            return res.status(404).json({
                message: 'Category not found in this store',
            });
        }

        await updateCategory(
            categoryId,
            req.storeId,
            name.trim(),
            description?.trim() || null
        );

        return res.status(200).json({
            message: 'Category updated successfully',
        });
    } catch (error) {
        console.error('Edit category error:', error);

        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                message: 'Category already exists in this store',
            });
        }

        return res.status(500).json({
            message: 'Server error while updating category',
        });
    }
};

// DELETE CATEGORY
const removeCategory = async (req, res) => {
    try {
        const categoryId = parsePositiveInt(req.params.id);

        if (!categoryId) {
            return res.status(400).json({
                message: 'Invalid category ID',
            });
        }

        const existingCategory = await getCategoryById(
            categoryId,
            req.storeId
        );

        if (!existingCategory) {
            return res.status(404).json({
                message: 'Category not found in this store',
            });
        }

        await deleteCategory(categoryId, req.storeId);

        return res.status(200).json({
            message: 'Category deleted successfully',
        });
    } catch (error) {
        console.error('Remove category error:', error);

        if (
            error.code === 'ER_ROW_IS_REFERENCED_2' ||
            error.errno === 1451
        ) {
            return res.status(409).json({
                message: 'Cannot delete category because products are linked to it',
            });
        }

        return res.status(500).json({
            message: 'Server error while deleting category',
        });
    }
};

module.exports = {
    addCategory,
    getCategories,
    editCategory,
    removeCategory,
};
