
const {
    createProduct,
    getAllProducts,
    getProductById,
    getProductBySlug,
    updateProduct,
    deleteProduct,
    getCategoryByIdAndStore,
    getStoreById,
    getStoreBySlug,
} = require('../models/productModel');

const parsePositiveInt = (value) => {
    if (
        (typeof value !== 'string' && typeof value !== 'number') ||
        typeof value === 'boolean'
    ) {
        return null;
    }

    const parsed = Number(String(value).trim());

    return Number.isSafeInteger(parsed) && parsed > 0
        ? parsed
        : null;
};

// PUBLIC STOREFRONT RESOLUTION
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

// CATEGORY VALIDATION
const resolveCategoryId = async (categoryId, storeId) => {
    if (
        categoryId === undefined ||
        categoryId === null ||
        categoryId === ''
    ) {
        return { categoryId: null };
    }

    const parsedId = parsePositiveInt(categoryId);

    if (!parsedId) {
        return { error: 'Invalid category ID' };
    }

    const category = await getCategoryByIdAndStore(parsedId, storeId);

    if (!category) {
        return { error: 'Category not found in this store', notFound: true };
    }

    return { categoryId: parsedId };
};

// CREATE PRODUCT
const addProduct = async (req, res) => {
    try {
        const {
            category_id,
            name,
            description,
            price,
            stock,
            image_url,
            variants
        } = req.body || {};

        if (
            typeof name !== 'string' ||
            !name.trim() ||
            name.trim().length > 200 ||
            price === undefined ||
            price === null ||
            typeof price === 'boolean' ||
            typeof price === 'object' ||
            String(price).trim() === ''
        ) {
            return res.status(400).json({
                message: 'Valid product name and price are required',
            });
        }

        if (
            description !== undefined &&
            description !== null &&
            typeof description !== 'string'
        ) {
            return res.status(400).json({
                message: 'Invalid product description',
            });
        }

        if (
            image_url !== undefined &&
            image_url !== null &&
            typeof image_url !== 'string'
        ) {
            return res.status(400).json({
                message: 'Invalid product image URL',
            });
        }

        const productPrice = Number(price);

        if (
            !Number.isFinite(productPrice) ||
            productPrice <= 0 ||
            productPrice > 99999999.99
        ) {
            return res.status(400).json({
                message: 'Invalid product price',
            });
        }

        if (
            typeof stock === 'boolean' ||
            typeof stock === 'object'
        ) {
            return res.status(400).json({
                message: 'Please enter a valid stock quantity',
            });
        }

        const productStock = stock === undefined ? 0 : Number(stock);

        if (!Number.isSafeInteger(productStock) || productStock < 0) {
            return res.status(400).json({
                message: 'Please enter a valid stock quantity',
            });
        }

        let validatedVariants;

        if (variants !== undefined) {
            if (!Array.isArray(variants) || variants.length === 0) {
                return res.status(400).json({
                    message: 'At least one valid product variant is required'
                });
            }

            const combinations = new Set();

            for (const variant of variants) {
                if (
                    !variant ||
                    typeof variant.size !== 'string' ||
                    !variant.size.trim() ||
                    variant.size.trim().length > 50 ||
                    typeof variant.colour !== 'string' ||
                    !variant.colour.trim() ||
                    variant.colour.trim().length > 50 ||
                    (
                        typeof variant.stock !== 'number' &&
                        (
                            typeof variant.stock !== 'string' ||
                            variant.stock.trim() === ''
                        )
                    ) ||
                    !Number.isSafeInteger(Number(variant.stock)) ||
                    Number(variant.stock) < 0
                ) {
                    return res.status(400).json({
                        message: 'Each variant must have a valid size, colour and stock'
                    });
                }

                const key =
                    `${variant.size.trim().toLowerCase()}::${variant.colour.trim().toLowerCase()}`;

                if (combinations.has(key)) {
                    return res.status(400).json({
                        message: 'Duplicate size and colour combinations are not allowed'
                    });
                }

                combinations.add(key);
            }

            validatedVariants = variants.map(variant => ({
                size: variant.size.trim(),
                colour: variant.colour.trim(),
                stock: Number(variant.stock)
            }));
        }

        const categoryResult = await resolveCategoryId(
            category_id,
            req.storeId
        );

        if (categoryResult.error) {
            return res.status(categoryResult.notFound ? 404 : 400).json({
                message: categoryResult.error,
            });
        }

        const createdProduct = await createProduct(
            req.storeId,
            categoryResult.categoryId,
            name.trim(),
            description?.trim() || null,
            productPrice,
            productStock,
            image_url?.trim() || null,
            validatedVariants
        );

        return res.status(201).json({
            message: 'Product created successfully',
            product: {
                id: createdProduct.insertId,
                slug: createdProduct.slug,
                stock: createdProduct.stock
            }
        });


    } catch (error) {
        console.error('Add product error:', error);

        return res.status(500).json({
            message: 'Server error while creating product',
        });
    }
};

// GET ALL PRODUCTS
const getProducts = async (req, res) => {
    try {
        const storeResult = await resolvePublicStoreId(req);

        if (storeResult.error) {
            return res.status(storeResult.notFound ? 404 : 400).json({
                message: storeResult.error,
            });
        }

        const {
            search,
            category_id,
            min_price,
            max_price,
            page = '1',
            limit = '50',
        } = req.query;

        if (
            Array.isArray(page) ||
            Array.isArray(limit) ||
            (search !== undefined && typeof search !== 'string')
        ) {
            return res.status(400).json({
                message: 'Invalid query parameters',
            });
        }

        const pageNumber = Number(page);
        const limitNumber = Number(limit);

        if (
            !Number.isSafeInteger(pageNumber) ||
            pageNumber < 1 ||
            !Number.isSafeInteger(limitNumber) ||
            limitNumber < 1 ||
            limitNumber > 50
        ) {
            return res.status(400).json({
                message: 'Invalid page or limit. Limit must be between 1 and 50.',
            });
        }

        const filters = {
            storeId: storeResult.storeId,
            limit: limitNumber,
            offset: (pageNumber - 1) * limitNumber,
        };

        if (search !== undefined) {
            filters.search = search.trim();
        }

        if (category_id !== undefined) {
            const parsedCategoryId = parsePositiveInt(category_id);

            if (!parsedCategoryId) {
                return res.status(400).json({
                    message: 'Invalid category ID',
                });
            }

            filters.category_id = parsedCategoryId;
        }

        for (const field of ['min_price', 'max_price']) {
            if (req.query[field] !== undefined) {
                const rawValue = req.query[field];

                if (
                    typeof rawValue !== 'string' ||
                    rawValue.trim() === '' ||
                    !Number.isFinite(Number(rawValue)) ||
                    Number(rawValue) < 0
                ) {
                    return res.status(400).json({
                        message: `Invalid ${field.replace('_', ' ')}`,
                    });
                }

                filters[field] = Number(rawValue);
            }
        }

        if (
            filters.min_price !== undefined &&
            filters.max_price !== undefined &&
            filters.min_price > filters.max_price
        ) {
            return res.status(400).json({
                message: 'Minimum price cannot exceed maximum price',
            });
        }

        const products = await getAllProducts(filters);

        return res.status(200).json({
            message: 'Products fetched successfully',
            count: products.length,
            page: pageNumber,
            limit: limitNumber,
            products,
        });
    } catch (error) {
        console.error('Get products error:', error);

        return res.status(500).json({
            message: 'Server error while fetching products',
        });
    }
};

// GET STORE OWNER PRODUCTS
const getAdminProducts = async (req, res) => {
    try {
        const products = await getAllProducts({
            storeId: req.storeId,
            limit: 50,
            offset: 0,
        });

        return res.status(200).json({
            message: 'Store products fetched successfully',
            products,
        });
    } catch (error) {
        console.error('Get admin products error:', error);

        return res.status(500).json({
            message: 'Unable to fetch store products',
        });
    }
};

// GET SINGLE PRODUCT - ID OR SLUG
const getSingleProduct = async (req, res) => {
    try {
        const storeResult = await resolvePublicStoreId(req);

        if (storeResult.error) {
            return res.status(storeResult.notFound ? 404 : 400).json({
                message: storeResult.error
            });
        }

        const productParam = req.params.id;

        if (
            typeof productParam !== 'string' ||
            !productParam.trim()
        ) {
            return res.status(400).json({
                message: 'Invalid product identifier'
            });
        }

        let product;

        if (/^[1-9]\d*$/.test(productParam)) {
            const productId = parsePositiveInt(productParam);

            product = await getProductById(
                productId,
                storeResult.storeId
            );
        } else {
            if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(productParam)) {
                return res.status(400).json({
                    message: 'Invalid product slug'
                });
            }

            product = await getProductBySlug(
                productParam,
                storeResult.storeId
            );
        }

        if (!product) {
            return res.status(404).json({
                message: 'Product not found'
            });
        }

        return res.status(200).json({
            message: 'Product fetched successfully',
            product
        });
    } catch (error) {
        console.error('Get product error:', error);

        return res.status(500).json({
            message: 'Server error while fetching product'
        });
    }
};


// UPDATE PRODUCT
const editProduct = async (req, res) => {
    try {
        const productId = parsePositiveInt(req.params.id);

        if (!productId) {
            return res.status(400).json({
                message: 'Invalid product ID',
            });
        }

        const {
            category_id,
            name,
            description,
            price,
            stock,
            image_url,
            variants
        } = req.body || {};

        if (
            typeof name !== 'string' ||
            !name.trim() ||
            name.trim().length > 200 ||
            price === undefined ||
            price === null ||
            typeof price === 'boolean' ||
            typeof price === 'object' ||
            String(price).trim() === '' ||
            stock === undefined ||
            stock === null ||
            String(stock).trim() === ''
        ) {
            return res.status(400).json({
                message: 'Valid product name, price and stock are required',
            });
        }

        if (
            description !== undefined &&
            description !== null &&
            typeof description !== 'string'
        ) {
            return res.status(400).json({
                message: 'Invalid product description',
            });
        }

        if (
            image_url !== undefined &&
            image_url !== null &&
            typeof image_url !== 'string'
        ) {
            return res.status(400).json({
                message: 'Invalid product image URL',
            });
        }

        if (
            typeof stock === 'boolean' ||
            typeof stock === 'object'
        ) {
            return res.status(400).json({
                message: 'Please enter a valid stock quantity',
            });
        }

        const productPrice = Number(price);
        const productStock = Number(stock);

        if (
            !Number.isFinite(productPrice) ||
            productPrice <= 0 ||
            productPrice > 99999999.99
        ) {
            return res.status(400).json({
                message: 'Invalid product price',
            });
        }

        if (!Number.isSafeInteger(productStock) || productStock < 0) {
            return res.status(400).json({
                message: 'Please enter a valid stock quantity',
            });
        }

        const existingProduct = await getProductById(
            productId,
            req.storeId
        );

        if (!existingProduct) {
            return res.status(404).json({
                message: 'Product not found in this store',
            });
        }

        const categoryResult = await resolveCategoryId(
            category_id,
            req.storeId
        );

        if (categoryResult.error) {
            return res.status(categoryResult.notFound ? 404 : 400).json({
                message: categoryResult.error,
            });
        }

        let validatedVariants;

        if (variants !== undefined) {
            if (!Array.isArray(variants)) {
                return res.status(400).json({
                    message: 'Invalid product variants',
                });
            }

            const combinations = new Set();

            for (const variant of variants) {
                if (
                    !variant ||
                    typeof variant.size !== 'string' ||
                    !variant.size.trim() ||
                    variant.size.trim().length > 50 ||
                    typeof variant.colour !== 'string' ||
                    !variant.colour.trim() ||
                    variant.colour.trim().length > 50 ||
                    (
                        typeof variant.stock !== 'number' &&
                        (
                            typeof variant.stock !== 'string' ||
                            variant.stock.trim() === ''
                        )
                    ) ||
                    !Number.isSafeInteger(Number(variant.stock)) ||
                    Number(variant.stock) < 0
                ) {
                    return res.status(400).json({
                        message: 'Each variant must have a valid size, colour and stock'
                    });
                }

                const key =
                    `${variant.size.trim().toLowerCase()}::${variant.colour.trim().toLowerCase()}`;

                if (combinations.has(key)) {
                    return res.status(400).json({
                        message: 'Duplicate size and colour combinations are not allowed'
                    });
                }

                combinations.add(key);
            }

            validatedVariants = variants.map(variant => ({
                size: variant.size.trim(),
                colour: variant.colour.trim(),
                stock: Number(variant.stock)
            }));
        } else if (existingProduct.variants?.length > 0) {
            validatedVariants = existingProduct.variants.map(variant => ({
                size: variant.size,
                colour: variant.colour,
                stock: Number(variant.stock)
            }));
        }

        const finalImageUrl =
            image_url === undefined
                ? existingProduct.image_url
                : image_url?.trim() || null;

        await updateProduct(
            productId,
            req.storeId,
            categoryResult.categoryId,
            name.trim(),
            description?.trim() || null,
            productPrice,
            productStock,
            finalImageUrl,
            validatedVariants
        );

        return res.status(200).json({
            message: 'Product updated successfully',
        });
    } catch (error) {
        console.error('Update product error:', error);

        return res.status(500).json({
            message: 'Server error while updating product',
        });
    }
};


// DELETE PRODUCT
const removeProduct = async (req, res) => {
    try {
        const productId = parsePositiveInt(req.params.id);

        if (!productId) {
            return res.status(400).json({
                message: 'Invalid product ID',
            });
        }

        const result = await deleteProduct(productId, req.storeId);

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: 'Product not found in this store',
            });
        }

        return res.status(200).json({
            message: 'Product deleted successfully',
        });
    } catch (error) {
        console.error('Delete product error:', error);

        if (
            error.code === 'ER_ROW_IS_REFERENCED_2' ||
            error.errno === 1451
        ) {
            return res.status(409).json({
                message: 'Cannot delete product because it is linked to existing records',
            });
        }

        return res.status(500).json({
            message: 'Server error while deleting product',
        });
    }
};

// UPLOAD PRODUCT IMAGE
const uploadProductImage = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                message: 'Product image is required',
            });
        }

        const baseUrl = process.env.BASE_URL?.replace(/\/+$/, '');

        if (!baseUrl) {
            return res.status(500).json({
                message: 'Image URL configuration is missing',
            });
        }

        const imageUrl =
            `${baseUrl}/uploads/${req.file.filename}`;

        return res.status(201).json({
            message: 'Product image uploaded successfully',
            image_url: imageUrl,
        });
    } catch (error) {
        console.error('Image upload error:', error);

        return res.status(500).json({
            message: 'Server error while uploading image',
        });
    }
};

module.exports = {
    addProduct,
    getProducts,
    getAdminProducts,
    getSingleProduct,
    editProduct,
    removeProduct,
    uploadProductImage,
};
