
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
    getAdminProducts,
    addAdminProduct,
    updateAdminProduct,
    deleteAdminProduct,
    uploadProductImage,
} from '../../service/adminProductService';
import { getAllCategories } from '../../service/categoryService';
import './AdminProducts.css';

const CLOTHING_SIZES = ['S', 'M', 'L', 'XL'];
const SHOE_SIZES = ['36', '37', '38', '39', '40', '41'];
const PRODUCT_COLOURS = ['Ivory', 'Black', 'Camel', 'Taupe'];

const createEmptyVariants = (sizes = CLOTHING_SIZES) =>
    sizes.flatMap((size) =>
        PRODUCT_COLOURS.map((colour) => ({
            size,
            colour,
            stock: 0,
        }))
    );

const getCategoryType = (categoryName = '') => {
    const name = String(categoryName).toLowerCase().trim();

    if (name.includes('accessor')) return 'normal';
    if (name.includes('shoe')) return 'shoes';

    return 'clothing';
};

function AdminProducts() {
    const shouldReduceMotion = useReducedMotion();

    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState('');
    const [editingId, setEditingId] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('all');

    const [formData, setFormData] = useState({
        category_id: '',
        name: '',
        description: '',
        price: '',
        stock: 0,
        image_url: '',
    });

    const [variants, setVariants] = useState(
        createEmptyVariants(CLOTHING_SIZES)
    );

    const selectedCategoryName = categories.find(
        (category) => String(category.id) === String(formData.category_id)
    )?.name || '';

    const productType = getCategoryType(selectedCategoryName);

    const activeSizes =
        productType === 'shoes' ? SHOE_SIZES : CLOTHING_SIZES;

    const isVariantProduct = productType !== 'normal';

    const fetchProducts = async () => {
        try {
            const data = await getAdminProducts();
            setProducts(data.products || []);
        } catch (err) {
            setMessage(
                err.response?.data?.message || 'Unable to load products'
            );
        } finally {
            setLoading(false);
        }
    };

    const fetchCategories = async () => {
        try {
            const data = await getAllCategories();
            setCategories(data.categories || []);
        } catch (err) {
            setMessage(
                err.response?.data?.message || 'Unable to load categories'
            );
        }
    };

    useEffect(() => {
        fetchProducts();
        fetchCategories();
    }, []);

    const filteredProducts = useMemo(() => {
        return products.filter((product) => {
            const matchesSearch = product.name
                ?.toLowerCase()
                .includes(searchTerm.toLowerCase());

            const matchesCategory =
                selectedCategory === 'all' ||
                String(product.category_id) === selectedCategory;

            return matchesSearch && matchesCategory;
        });
    }, [products, searchTerm, selectedCategory]);

    const totalStock = products.reduce(
        (total, product) => total + Number(product.stock || 0),
        0
    );

    const lowStock = products.filter(
        (product) =>
            Number(product.stock) > 0 &&
            Number(product.stock) <= 5
    ).length;

    const outOfStock = products.filter(
        (product) => Number(product.stock) === 0
    ).length;

    const variantTotalStock = variants.reduce(
        (total, variant) => total + Number(variant.stock || 0),
        0
    );

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value,
        }));

        if (name === 'category_id') {
            const selectedCategory = categories.find(
                (category) => String(category.id) === String(value)
            );

            const newType = getCategoryType(selectedCategory?.name);

            if (newType === 'shoes') {
                setVariants(createEmptyVariants(SHOE_SIZES));
            } else if (newType === 'clothing') {
                setVariants(createEmptyVariants(CLOTHING_SIZES));
            } else {
                setVariants([]);
            }
        }
    };

    const handleVariantStockChange = (size, colour, value) => {
        const stock = value === ''
            ? ''
            : Math.max(0, Math.floor(Number(value)));

        setVariants((previous) =>
            previous.map((variant) =>
                variant.size === size && variant.colour === colour
                    ? { ...variant, stock }
                    : variant
            )
        );
    };

    const resetForm = () => {
        setFormData({
            category_id: '',
            name: '',
            description: '',
            price: '',
            stock: 0,
            image_url: '',
        });

        setVariants(createEmptyVariants(CLOTHING_SIZES));
        setEditingId(null);
    };

    const handleImageUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const data = new FormData();
        data.append('image', file);

        try {
            setUploading(true);

            const response = await uploadProductImage(data);

            setFormData((previous) => ({
                ...previous,
                image_url: response.image_url,
            }));

            setMessage('Image uploaded successfully');
        } catch (err) {
            setMessage(
                err.response?.data?.message || 'Image upload failed'
            );
        } finally {
            setUploading(false);
            e.target.value = '';
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');

        const preparedVariants = isVariantProduct
            ? variants.map((variant) => ({
                size: variant.size,
                colour: variant.colour,
                stock: Number(variant.stock || 0),
            }))
            : [];

        const normalStock = Math.max(
            0,
            Math.floor(Number(formData.stock || 0))
        );

        const calculatedStock = isVariantProduct
            ? preparedVariants.reduce(
                (total, variant) => total + variant.stock,
                0
            )
            : normalStock;

        const productData = {
            ...formData,
            category_id: formData.category_id
                ? Number(formData.category_id)
                : null,
            price: Number(formData.price),
            stock: calculatedStock,
            variants: preparedVariants,
        };

        try {
            if (editingId) {
                await updateAdminProduct(editingId, productData);
                setMessage('Product updated successfully');
            } else {
                await addAdminProduct(productData);
                setMessage('Product added successfully');
            }

            resetForm();
            await fetchProducts();
        } catch (err) {
            setMessage(
                err.response?.data?.message || 'Unable to save product'
            );
        }
    };

    const handleEdit = (product) => {
        const categoryName =
            product.category_name ||
            categories.find(
                (category) =>
                    String(category.id) === String(product.category_id)
            )?.name ||
            '';

        const type = getCategoryType(categoryName);
        const sizes = type === 'shoes' ? SHOE_SIZES : CLOTHING_SIZES;

        setEditingId(product.id);

        setFormData({
            category_id: product.category_id || '',
            name: product.name || '',
            description: product.description || '',
            price: product.price || '',
            stock: Number(product.stock || 0),
            image_url: product.image_url || '',
        });

        if (type === 'normal') {
            setVariants([]);
        } else {
            const existingVariants = Array.isArray(product.variants)
                ? product.variants
                : [];

            const updatedVariants = createEmptyVariants(sizes).map(
                (defaultVariant) => {
                    const existing = existingVariants.find(
                        (variant) =>
                            String(variant.size) === String(defaultVariant.size) &&
                            variant.colour === defaultVariant.colour
                    );

                    return {
                        ...defaultVariant,
                        stock: existing ? Number(existing.stock) : 0,
                    };
                }
            );

            setVariants(updatedVariants);
        }

        setMessage('');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            'Are you sure you want to delete this product?'
        );

        if (!confirmed) return;

        try {
            await deleteAdminProduct(id);
            setMessage('Product deleted successfully');
            await fetchProducts();
        } catch (err) {
            setMessage(
                err.response?.data?.message || 'Unable to delete product'
            );
        }
    };

    if (loading) {
        return (
            <div className="aurel-products-loading">
                <div className="aurel-products-spinner"></div>
                <p>Loading products...</p>
            </div>
        );
    }

    return (
        <motion.div
            className="aurel-products-page"
            initial={shouldReduceMotion ? false : { opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
                duration: shouldReduceMotion ? 0 : 0.7,
                ease: [0.22, 1, 0.36, 1],
            }}
        >
            <div className="aurel-products-container">
                <div className="aurel-products-breadcrumb">
                    <Link to="/admin/dashboard">Dashboard</Link>
                    <span>/</span>
                    <span>Products</span>
                </div>

                <header className="aurel-products-header">
                    <div>
                        <p className="aurel-products-eyebrow">STORE MANAGEMENT</p>
                        <h1>Products</h1>
                        <p className="aurel-products-subtitle">
                            Manage your catalogue, inventory and product details.
                        </p>
                    </div>

                    <motion.button
                        className="aurel-products-add-button"
                        onClick={() => {
                            resetForm();
                            document.getElementById('product-form')?.scrollIntoView({
                                behavior: 'smooth',
                            });
                        }}
                        whileHover={shouldReduceMotion ? {} : { scale: 1.04 }}
                        whileTap={shouldReduceMotion ? {} : { scale: 0.96 }}
                    >
                        <span>+</span> Add Product
                    </motion.button>
                </header>

                {message && (
                    <div className="aurel-products-message">
                        <span>{message}</span>
                        <button onClick={() => setMessage('')}>×</button>
                    </div>
                )}

                <motion.section
                    className="aurel-products-stats"
                    initial="hidden"
                    animate="visible"
                    variants={{
                        hidden: {},
                        visible: {
                            transition: {
                                staggerChildren: shouldReduceMotion ? 0 : 0.12,
                            },
                        },
                    }}
                >
                    {[
                        {
                            label: 'Total Products',
                            icon: '▦',
                            value: products.length,
                            description: 'Products in your catalogue',
                        },
                        {
                            label: 'Total Stock',
                            icon: '▤',
                            value: totalStock,
                            description: 'Available inventory units',
                        },
                        {
                            label: 'Low Stock',
                            icon: '!',
                            value: lowStock,
                            description: 'Products with 1–5 units',
                        },
                        {
                            label: 'Out of Stock',
                            icon: '○',
                            value: outOfStock,
                            description: 'Products needing restock',
                        },
                    ].map((stat) => (
                        <motion.div
                            key={stat.label}
                            className="aurel-products-stat"
                            variants={{
                                hidden: { opacity: 0, y: 25 },
                                visible: { opacity: 1, y: 0 },
                            }}
                            transition={{
                                duration: shouldReduceMotion ? 0 : 0.55,
                                ease: [0.22, 1, 0.36, 1],
                            }}
                            whileHover={
                                shouldReduceMotion ? {} : {
                                    y: -6,
                                    transition: { duration: 0.25 },
                                }
                            }
                        >
                            <div className="aurel-products-stat-top">
                                <span>{stat.label}</span>
                                <span className="aurel-products-stat-icon">
                                    {stat.icon}
                                </span>
                            </div>

                            <h2>{stat.value.toLocaleString('en-IN')}</h2>
                            <p>{stat.description}</p>
                        </motion.div>
                    ))}
                </motion.section>

                <motion.section
                    className="aurel-product-form-section"
                    id="product-form"
                    initial={shouldReduceMotion ? false : { opacity: 0, y: 35 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{
                        duration: shouldReduceMotion ? 0 : 0.7,
                        ease: [0.22, 1, 0.36, 1],
                    }}
                >
                    <div className="aurel-product-section-heading">
                        <div>
                            <p className="aurel-products-eyebrow">
                                PRODUCT INFORMATION
                            </p>
                            <h2>{editingId ? 'Edit Product' : 'Add New Product'}</h2>
                        </div>

                        {editingId && (
                            <button
                                className="aurel-products-cancel"
                                type="button"
                                onClick={resetForm}
                            >
                                Cancel editing
                            </button>
                        )}
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div className="aurel-product-form-grid">
                            <div className="aurel-product-field">
                                <label>Product Name *</label>
                                <input
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    placeholder="Enter product name"
                                    required
                                />
                            </div>

                            <div className="aurel-product-field">
                                <label>Category</label>
                                <select
                                    name="category_id"
                                    value={formData.category_id}
                                    onChange={handleChange}
                                >
                                    <option value="">Select category (Optional)</option>
                                    {categories.map((category) => (
                                        <option key={category.id} value={category.id}>
                                            {category.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="aurel-product-field">
                                <label>Price (₹) *</label>
                                <input
                                    name="price"
                                    type="number"
                                    min="0.01"
                                    step="0.01"
                                    value={formData.price}
                                    onChange={handleChange}
                                    placeholder="0.00"
                                    required
                                />
                            </div>

                            {isVariantProduct ? (
                                <div className="aurel-product-field">
                                    <label>Total Variant Stock</label>
                                    <div className="aurel-variant-stock-total">
                                        <strong>
                                            {variantTotalStock.toLocaleString('en-IN')}
                                        </strong>
                                        <span>
                                            Units across all size and colour combinations
                                        </span>
                                    </div>
                                </div>
                            ) : (
                                <div className="aurel-product-field">
                                    <label>Product Stock *</label>
                                    <input
                                        name="stock"
                                        type="number"
                                        min="0"
                                        step="1"
                                        value={formData.stock}
                                        onChange={handleChange}
                                        placeholder="Enter available stock"
                                        required
                                    />
                                    <small>Accessories use normal product stock.</small>
                                </div>
                            )}

                            <div className="aurel-product-field aurel-product-full">
                                <label>Description</label>
                                <textarea
                                    name="description"
                                    value={formData.description}
                                    onChange={handleChange}
                                    placeholder="Write a short product description..."
                                    rows="4"
                                />
                            </div>

                            {isVariantProduct && (
                                <div className="aurel-product-field aurel-product-full">
                                    <div className="aurel-variant-heading">
                                        <div>
                                            <label>SIZE & COLOUR INVENTORY</label>
                                            <p>
                                                Each combination has its own stock quantity.
                                            </p>
                                        </div>

                                        <span>
                                            {activeSizes.length * PRODUCT_COLOURS.length} COMBINATIONS
                                        </span>
                                    </div>

                                    <div className="aurel-variant-table-wrapper">
                                        <table className="aurel-variant-table">
                                            <thead>
                                                <tr>
                                                    <th>SIZE</th>
                                                    {PRODUCT_COLOURS.map((colour) => (
                                                        <th key={colour}>{colour}</th>
                                                    ))}
                                                    <th>SIZE TOTAL</th>
                                                </tr>
                                            </thead>

                                            <tbody>
                                                {activeSizes.map((size) => {
                                                    const sizeTotal = variants
                                                        .filter(
                                                            (variant) =>
                                                                String(variant.size) === String(size)
                                                        )
                                                        .reduce(
                                                            (total, variant) =>
                                                                total + Number(variant.stock || 0),
                                                            0
                                                        );

                                                    return (
                                                        <tr key={size}>
                                                            <td>
                                                                <strong className="aurel-variant-size">
                                                                    {size}
                                                                </strong>
                                                            </td>

                                                            {PRODUCT_COLOURS.map((colour) => {
                                                                const variant = variants.find(
                                                                    (item) =>
                                                                        String(item.size) === String(size) &&
                                                                        item.colour === colour
                                                                );

                                                                return (
                                                                    <td key={colour}>
                                                                        <input
                                                                            type="number"
                                                                            min="0"
                                                                            step="1"
                                                                            aria-label={`${size} ${colour} stock`}
                                                                            value={variant?.stock ?? 0}
                                                                            onChange={(e) =>
                                                                                handleVariantStockChange(
                                                                                    size,
                                                                                    colour,
                                                                                    e.target.value
                                                                                )
                                                                            }
                                                                        />
                                                                    </td>
                                                                );
                                                            })}

                                                            <td>
                                                                <strong className="aurel-variant-row-total">
                                                                    {sizeTotal}
                                                                </strong>
                                                            </td>
                                                        </tr>
                                                    );
                                                })}
                                            </tbody>

                                            <tfoot>
                                                <tr>
                                                    <th>COLOUR TOTAL</th>

                                                    {PRODUCT_COLOURS.map((colour) => {
                                                        const colourTotal = variants
                                                            .filter(
                                                                (variant) =>
                                                                    variant.colour === colour
                                                            )
                                                            .reduce(
                                                                (total, variant) =>
                                                                    total + Number(variant.stock || 0),
                                                                0
                                                            );

                                                        return (
                                                            <th key={colour}>
                                                                {colourTotal}
                                                            </th>
                                                        );
                                                    })}

                                                    <th>{variantTotalStock}</th>
                                                </tr>
                                            </tfoot>
                                        </table>
                                    </div>

                                    <p className="aurel-variant-note">
                                        Enter 0 for combinations that are currently unavailable.
                                    </p>
                                </div>
                            )}

                            <div className="aurel-product-field aurel-product-full">
                                <label>Product Image</label>

                                <div className="aurel-product-upload-area">
                                    <div>
                                        <span className="aurel-upload-icon">↑</span>
                                        <strong>Upload product image</strong>
                                        <p>Choose an image from your device</p>
                                    </div>

                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={handleImageUpload}
                                    />
                                </div>

                                {uploading && (
                                    <p className="aurel-upload-status">
                                        Uploading image...
                                    </p>
                                )}

                                {formData.image_url && (
                                    <div className="aurel-product-preview">
                                        <img
                                            src={formData.image_url}
                                            alt="Product preview"
                                        />
                                        <span>Image uploaded</span>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="aurel-product-form-actions">
                            <motion.button
                                type="submit"
                                disabled={uploading}
                                className="aurel-product-submit"
                                whileHover={shouldReduceMotion ? {} : { scale: 1.03 }}
                                whileTap={shouldReduceMotion ? {} : { scale: 0.97 }}
                            >
                                {editingId ? 'Save Changes' : 'Add Product'}
                            </motion.button>

                            {editingId && (
                                <button
                                    type="button"
                                    onClick={resetForm}
                                    className="aurel-product-secondary"
                                >
                                    Discard Changes
                                </button>
                            )}
                        </div>
                    </form>
                </motion.section>

                <motion.section
                    className="aurel-products-list-section"
                    initial={shouldReduceMotion ? false : { opacity: 0, y: 35 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.1 }}
                    transition={{
                        duration: shouldReduceMotion ? 0 : 0.7,
                        ease: [0.22, 1, 0.36, 1],
                    }}
                >
                    <div className="aurel-product-list-heading">
                        <div>
                            <p className="aurel-products-eyebrow">YOUR CATALOGUE</p>
                            <h2>
                                All Products <span>({filteredProducts.length})</span>
                            </h2>
                        </div>
                    </div>

                    <div className="aurel-products-toolbar">
                        <div className="aurel-products-search">
                            <span>⌕</span>
                            <input
                                type="text"
                                placeholder="Search products..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>

                        <select
                            value={selectedCategory}
                            onChange={(e) => setSelectedCategory(e.target.value)}
                            className="aurel-products-filter"
                        >
                            <option value="all">All Categories</option>
                            {categories.map((category) => (
                                <option key={category.id} value={category.id}>
                                    {category.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="aurel-products-table-wrapper">
                        <table className="aurel-products-table">
                            <thead>
                                <tr>
                                    <th>PRODUCT</th>
                                    <th>CATEGORY</th>
                                    <th>PRICE</th>
                                    <th>STOCK</th>
                                    <th>STATUS</th>
                                    <th>ACTIONS</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredProducts.length === 0 ? (
                                    <tr>
                                        <td colSpan="6" className="aurel-products-empty">
                                            No products found.
                                        </td>
                                    </tr>
                                ) : (
                                    filteredProducts.map((product) => (
                                        <motion.tr
                                            key={product.id}
                                            initial={shouldReduceMotion ? false : { opacity: 0 }}
                                            whileInView={{ opacity: 1 }}
                                            viewport={{ once: true, amount: 0.2 }}
                                            transition={{
                                                duration: shouldReduceMotion ? 0 : 0.4,
                                                ease: 'easeOut',
                                            }}
                                        >
                                            <td>
                                                <div className="aurel-product-table-info">
                                                    {product.image_url ? (
                                                        <img
                                                            src={
                                                                product.image_url?.startsWith('http://localhost:5000')
                                                                    ? product.image_url.replace(
                                                                        'http://localhost:5000',
                                                                        import.meta.env.PROD
                                                                            ? 'https://aurel-ecommerce-saas.onrender.com'
                                                                            : 'http://localhost:5000'
                                                                    )
                                                                    : product.image_url
                                                            }
                                                            alt={product.name}
                                                        />
                                                    ) : (
                                                        <div className="aurel-product-no-image">
                                                            —
                                                        </div>
                                                    )}

                                                    <div>
                                                        <strong>{product.name}</strong>
                                                        <span>Product #{product.id}</span>
                                                    </div>
                                                </div>
                                            </td>

                                            <td>
                                                {product.category_name || 'Uncategorised'}
                                            </td>

                                            <td className="aurel-product-price">
                                                ₹{Number(product.price).toLocaleString('en-IN')}
                                            </td>

                                            <td>{product.stock}</td>

                                            <td>
                                                <span
                                                    className={`aurel-product-status ${Number(product.stock) === 0
                                                        ? 'out'
                                                        : Number(product.stock) <= 5
                                                            ? 'low'
                                                            : 'available'
                                                        }`}
                                                >
                                                    {Number(product.stock) === 0
                                                        ? 'Out of stock'
                                                        : Number(product.stock) <= 5
                                                            ? 'Low stock'
                                                            : 'In stock'}
                                                </span>
                                            </td>

                                            <td>
                                                <div className="aurel-product-actions">
                                                    <motion.button
                                                        onClick={() => handleEdit(product)}
                                                        className="aurel-product-edit"
                                                        whileHover={shouldReduceMotion ? {} : {
                                                            y: -2,
                                                            scale: 1.04,
                                                        }}
                                                        whileTap={shouldReduceMotion ? {} : {
                                                            scale: 0.96,
                                                        }}
                                                    >
                                                        Edit
                                                    </motion.button>

                                                    <motion.button
                                                        onClick={() => handleDelete(product.id)}
                                                        className="aurel-product-delete"
                                                        whileHover={shouldReduceMotion ? {} : {
                                                            y: -2,
                                                            scale: 1.04,
                                                        }}
                                                        whileTap={shouldReduceMotion ? {} : {
                                                            scale: 0.96,
                                                        }}
                                                    >
                                                        Delete
                                                    </motion.button>
                                                </div>
                                            </td>
                                        </motion.tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </motion.section>

                <footer className="aurel-products-footer">
                    AUREL STORE MANAGEMENT <span>·</span> PRODUCT CATALOGUE
                </footer>
            </div>
        </motion.div>
    );
}

export default AdminProducts;
