
import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { getProductById, addToCart } from '../service/productServices';
import Navbar from '../pages/Navbar';
import { motion, useReducedMotion } from 'framer-motion';
import './ProductDetails.css';

const getProductType = (product) => {
    const category = String(
        product?.category_name ||
        product?.category?.name ||
        product?.category_slug ||
        ''
    ).toLowerCase().trim();

    if (category === 'shoes' || category.includes('shoe')) {
        return 'footwear';
    }

    if (
        category === 'accessories' ||
        category.includes('accessor')
    ) {
        return 'normal';
    }

    return 'clothing';
};

const colorSwatches = {
    Ivory: '#F2EBDD',
    Black: '#171717',
    Camel: '#C19A6B',
    Taupe: '#8B8178'
};

function ProductDetails() {
    const shouldReduceMotion = useReducedMotion();
    const params = useParams();
    const navigate = useNavigate();

    const productSlug = params.slug || params.id;
    const storeSlug = params.storeSlug;

    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const [actionLoading, setActionLoading] = useState(false);

    const [selectedColor, setSelectedColor] = useState('');
    const [selectedSize, setSelectedSize] = useState('');
    const [quantity, setQuantity] = useState(1);

    const [activeInfo, setActiveInfo] = useState('delivery');

    useEffect(() => {
        const fetchProduct = async () => {
            setLoading(true);
            setError('');
            setProduct(null);
            setMessage('');

            try {
                const data = await getProductById(
                    productSlug,
                    storeSlug || null
                );

                const currentProduct = data.product || data;

                setProduct(currentProduct);
                setQuantity(1);

                const productType = getProductType(currentProduct);
                const variants = currentProduct.variants || [];

                if (productType !== 'normal' && variants.length > 0) {
                    const availableVariant = variants.find(
                        (variant) => Number(variant.stock) > 0
                    );

                    const initialVariant = availableVariant || variants[0];

                    setSelectedColor(initialVariant.colour || '');
                    setSelectedSize(initialVariant.size || '');
                } else {
                    setSelectedColor('');
                    setSelectedSize('');
                }
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    'Unable to load product'
                );
            } finally {
                setLoading(false);
            }
        };

        if (productSlug) {
            fetchProduct();
        }

        window.scrollTo(0, 0);
    }, [productSlug, storeSlug]);

    const productType = getProductType(product);
    const variants = product?.variants || [];

    const hasVariants =
        productType === 'clothing' || productType === 'footwear';

    const availableColors = useMemo(() => {
        return [
            ...new Set(
                variants
                    .filter((variant) => Number(variant.stock) > 0)
                    .map((variant) => variant.colour)
                    .filter(Boolean)
            ),
        ];
    }, [variants]);

    const availableSizes = useMemo(() => {
        const sizes = [
            ...new Set(
                variants
                    .filter(
                        (variant) => variant.colour === selectedColor
                    )
                    .map((variant) => variant.size)
                    .filter(Boolean)
            ),
        ];

        if (productType === 'footwear') {
            return sizes.sort((a, b) => Number(a) - Number(b));
        }

        const sizeOrder = ['S', 'M', 'L', 'XL'];

        return sizes.sort(
            (a, b) => sizeOrder.indexOf(a) - sizeOrder.indexOf(b)
        );
    }, [variants, selectedColor, productType]);

    const selectedVariant = useMemo(() => {
        if (!hasVariants || !selectedColor || !selectedSize) {
            return null;
        }

        return variants.find(
            (variant) =>
                variant.colour === selectedColor &&
                String(variant.size) === String(selectedSize)
        ) || null;
    }, [variants, hasVariants, selectedColor, selectedSize]);

    const currentStock = hasVariants
        ? Number(selectedVariant?.stock || 0)
        : Number(product?.stock || 0);

    const imageUrl = product?.image_url
        ? product.image_url.startsWith('data:') ||
            product.image_url.startsWith('blob:')
            ? product.image_url
            : product.image_url.startsWith('http://localhost:5000')
                ? product.image_url.replace(
                    'http://localhost:5000',
                    import.meta.env.PROD
                        ? 'https://aurel-ecommerce-saas.onrender.com'
                        : 'http://localhost:5000'
                )
                : product.image_url.startsWith('http')
                    ? product.image_url
                    : `${import.meta.env.PROD
                        ? 'https://aurel-ecommerce-saas.onrender.com'
                        : 'http://localhost:5000'
                    }/${product.image_url.replace(/^\/+/, '')}`
        : '';

    const handleColorChange = (color) => {
        setSelectedColor(color);
        setQuantity(1);

        const matchingVariants = variants.filter(
            (variant) => variant.colour === color
        );

        const availableVariant = matchingVariants.find(
            (variant) => Number(variant.stock) > 0
        );

        setSelectedSize(
            availableVariant?.size || matchingVariants[0]?.size || ''
        );

        setMessage('');
    };

    const handleSizeChange = (size) => {
        setSelectedSize(size);
        setQuantity(1);
        setMessage('');
    };

    const handleQuantityChange = (amount) => {
        setQuantity((current) =>
            Math.min(
                Math.max(1, current + amount),
                currentStock
            )
        );
    };

    const handlePlaceOrder = async () => {
        if (hasVariants && !selectedVariant) {
            setMessage(
                productType === 'footwear'
                    ? 'Please select an available shoe size and colour.'
                    : 'Please select an available size and colour.'
            );
            return;
        }

        if (currentStock <= 0) {
            setMessage('This selection is currently out of stock.');
            return;
        }

        if (quantity > currentStock) {
            setMessage('Selected quantity exceeds available stock.');
            return;
        }

        try {
            setActionLoading(true);
            setMessage('');

            await addToCart(
                product.id,
                quantity,
                selectedVariant?.id || null,
                product.store_id
            );

            navigate(
                storeSlug
                    ? `/store/${storeSlug}/checkout`
                    : '/checkout'
            );
        } catch (err) {
            setMessage(
                err.response?.data?.message ||
                'Unable to proceed to checkout'
            );
        } finally {
            setActionLoading(false);
        }
    };

    const handleShare = async () => {
        const shareData = {
            title: product.name,
            text: product.description || product.name,
            url: window.location.href,
        };

        try {
            if (navigator.share) {
                await navigator.share(shareData);
            } else {
                await navigator.clipboard.writeText(shareData.url);
                setMessage('Product link copied!');
            }
        } catch (err) {
            if (err.name !== 'AbortError') {
                setMessage('Unable to share product.');
            }
        }
    };

    const handleAskQuestion = () => {
        const subject = encodeURIComponent(
            `Question about ${product.name}`
        );

        const body = encodeURIComponent(
            `Hello AUREL,\n\nI have a question about ${product.name}.\nProduct ID: ${product.id}\n\n`
        );

        window.location.href =
            `mailto:support@aurel.com?subject=${subject}&body=${body}`;
    };

    if (loading) {
        return (
            <div className="aurel-product-loading">
                <Navbar />

                <motion.p
                    initial={shouldReduceMotion ? false : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.8 }}
                >
                    Preparing your selection...
                </motion.p>
            </div>
        );
    }

    if (error || !product) {
        return (
            <div className="aurel-product-loading">
                <Navbar />

                <motion.div
                    initial={shouldReduceMotion ? false : { opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7 }}
                >
                    <p>{error || 'Product not found.'}</p>

                    <Link to={storeSlug ? `/store/${storeSlug}` : '/home'}>
                        Back to Home ↗
                    </Link>
                </motion.div>
            </div>
        );
    }

    return (
        <main className="aurel-product-page">
            <Navbar />

            <div className="aurel-product-breadcrumb">
                <Link to={storeSlug ? `/store/${storeSlug}` : '/home'}>
                    Home
                </Link>
                <span>/</span>
                <span>{product.category_name || 'Collection'}</span>
                <span>/</span>
                <span>{product.name}</span>
            </div>

            <section className="aurel-product-main">
                <motion.div
                    className="aurel-product-gallery"
                    initial={shouldReduceMotion ? false : { opacity: 0, x: -35 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
                >
                    <div className="aurel-product-main-image">
                        {imageUrl ? (
                            <motion.img
                                src={imageUrl}
                                alt={product.name}
                                initial={shouldReduceMotion ? false : { scale: 1.08, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
                            />
                        ) : (
                            <div className="aurel-product-no-image">
                                AUREL
                                <span>IMAGE COMING SOON</span>
                            </div>
                        )}

                        <span className="aurel-product-image-label">
                            AUREL — THE EDIT
                        </span>
                    </div>

                    {imageUrl && (
                        <div className="aurel-product-thumbnails">
                            <button className="is-active" type="button">
                                <img src={imageUrl} alt={product.name} />
                            </button>
                        </div>
                    )}
                </motion.div>

                <motion.div
                    className="aurel-product-details"
                    initial={shouldReduceMotion ? false : { opacity: 0, x: 35 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 1.1, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
                >
                    <p className="aurel-product-eyebrow">
                        {product.category_name || 'AUREL COLLECTION'}
                    </p>

                    <h1>{product.name}</h1>

                    <p className="aurel-product-description">
                        {product.description}
                    </p>

                    <div className="aurel-product-price">
                        ₹{Number(product.price).toLocaleString('en-IN')}
                    </div>

                    <div className="aurel-product-stock">
                        <span className="aurel-stock-dot" />

                        {!hasVariants
                            ? Number(product.stock) > 0
                                ? `${product.stock} pieces available`
                                : 'Currently unavailable'
                            : !selectedVariant
                                ? 'Select a size and colour'
                                : currentStock > 0
                                    ? `${currentStock} pieces available`
                                    : 'Currently unavailable'
                        }
                    </div>

                    {hasVariants && (
                        <>
                            <div className="aurel-product-option">
                                <div className="aurel-option-heading">
                                    <span>COLOR</span>
                                    <strong>{selectedColor || 'Select colour'}</strong>
                                </div>

                                <div className="aurel-color-options">
                                    {availableColors.map((color) => (
                                        <button
                                            type="button"
                                            key={color}
                                            className={
                                                selectedColor === color
                                                    ? 'is-selected'
                                                    : ''
                                            }
                                            style={{
                                                '--swatch-color':
                                                    colorSwatches[color] || '#b5aa9b',
                                            }}
                                            onClick={() => handleColorChange(color)}
                                            aria-label={color}
                                            title={color}
                                        />
                                    ))}
                                </div>
                            </div>

                            <div className="aurel-product-option">
                                <div className="aurel-option-heading">
                                    <span>
                                        {productType === 'footwear'
                                            ? 'SELECT SHOE SIZE'
                                            : 'SELECT SIZE'}
                                    </span>

                                    {productType === 'clothing' && (
                                        <span className="aurel-size-guide">
                                            SIZE GUIDE
                                        </span>
                                    )}
                                </div>

                                <div className="aurel-size-options">
                                    {availableSizes.map((size) => {
                                        const sizeVariant = variants.find(
                                            (variant) =>
                                                variant.colour === selectedColor &&
                                                String(variant.size) === String(size)
                                        );

                                        const sizeOutOfStock =
                                            !sizeVariant ||
                                            Number(sizeVariant.stock) <= 0;

                                        return (
                                            <button
                                                type="button"
                                                key={size}
                                                className={
                                                    String(selectedSize) === String(size)
                                                        ? 'is-selected'
                                                        : ''
                                                }
                                                onClick={() => handleSizeChange(size)}
                                                disabled={sizeOutOfStock}
                                                title={
                                                    sizeOutOfStock
                                                        ? 'Out of stock'
                                                        : size
                                                }
                                            >
                                                {size}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        </>
                    )}

                    <div className="aurel-product-option">
                        <div className="aurel-option-heading">
                            <span>QUANTITY</span>
                        </div>

                        <div className="aurel-quantity-control">
                            <button
                                type="button"
                                onClick={() => handleQuantityChange(-1)}
                                disabled={quantity <= 1}
                            >
                                −
                            </button>

                            <span>{quantity}</span>

                            <button
                                type="button"
                                onClick={() => handleQuantityChange(1)}
                                disabled={
                                    currentStock <= 0 ||
                                    quantity >= currentStock
                                }
                            >
                                +
                            </button>
                        </div>
                    </div>

                    {message && (
                        <p className="aurel-product-message">
                            {message}
                        </p>
                    )}

                    <div className="aurel-product-actions">
                        <button
                            className="aurel-add-cart"
                            onClick={handlePlaceOrder}
                            disabled={
                                actionLoading ||
                                currentStock <= 0 ||
                                (hasVariants && !selectedVariant)
                            }
                        >
                            {currentStock <= 0
                                ? 'OUT OF STOCK'
                                : actionLoading
                                    ? 'PLEASE WAIT...'
                                    : 'PLACE ORDER — ↗'}
                        </button>
                    </div>

                    {hasVariants && !selectedVariant && currentStock > 0 && (
                        <p className="aurel-size-reminder">
                            Please select an available size and colour before placing your order.
                        </p>
                    )}

                    <div className="aurel-product-small-info">
                        <span>FREE SHIPPING ON ORDERS OVER $75</span>
                        <span>SECURE CHECKOUT</span>
                    </div>
                </motion.div>
            </section>

            <motion.section
                className="aurel-product-information"
                initial={shouldReduceMotion ? false : { opacity: 0, y: 35 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            >
                <div className="aurel-product-info-tabs">
                    <button
                        className={activeInfo === 'delivery' ? 'active' : ''}
                        onClick={() => setActiveInfo('delivery')}
                    >
                        DELIVERY & RETURN
                    </button>

                    <button
                        className={activeInfo === 'question' ? 'active' : ''}
                        onClick={() => setActiveInfo('question')}
                    >
                        ASK A QUESTION
                    </button>

                    <button
                        className={activeInfo === 'share' ? 'active' : ''}
                        onClick={() => setActiveInfo('share')}
                    >
                        SHARE
                    </button>
                </div>

                <div className="aurel-product-info-content">
                    {activeInfo === 'delivery' && (
                        <div className="aurel-delivery-content">
                            <h3>Delivery & Return</h3>

                            <p>
                                Estimated delivery: 12–26 days
                                (International), 3–6 days (United States).
                            </p>

                            <p>
                                Return within 45 days of purchase.
                                Duties and taxes are non-refundable.
                            </p>

                            <p>
                                For delivery or return assistance,
                                please contact the AUREL support team.
                            </p>
                        </div>
                    )}

                    {activeInfo === 'question' && (
                        <div className="aurel-question-content">
                            <div>
                                <h3>Have a question about this piece?</h3>
                                <p>
                                    Our team will be happy to assist you.
                                </p>
                            </div>

                            <button onClick={handleAskQuestion}>
                                ASK A QUESTION ↗
                            </button>
                        </div>
                    )}

                    {activeInfo === 'share' && (
                        <div className="aurel-question-content">
                            <div>
                                <h3>Share this piece</h3>
                                <p>
                                    Share this selection with someone.
                                </p>
                            </div>

                            <button onClick={handleShare}>
                                SHARE PRODUCT ↗
                            </button>
                        </div>
                    )}
                </div>

                <div className="aurel-product-store-info">
                    <h3>Product Information</h3>

                    <div className="aurel-product-meta">
                        <div>
                            <span>SKU</span>
                            <strong>{product.sku || '—'}</strong>
                        </div>

                        <div>
                            <span>VENDOR</span>
                            <strong>{storeSlug || 'AUREL'}</strong>
                        </div>

                        <div>
                            <span>AVAILABLE</span>
                            <strong>
                                {currentStock > 0 ? 'In Stock' : 'Out of Stock'}
                            </strong>
                        </div>

                        <div>
                            <span>CATEGORY</span>
                            <strong>
                                {product.category_name || '—'}
                            </strong>
                        </div>
                    </div>
                </div>

                <div className="aurel-safe-checkout">
                    <h3>Guaranteed Safe Checkout</h3>

                    <div className="aurel-payment-methods">
                        <span>VISA</span>
                        <span>mastercard</span>
                        <span>RuPay</span>
                        <span>UPI</span>
                        <span>G Pay</span>
                        <span>PAYTM</span>
                    </div>

                    <p>
                        Your payment information is processed securely.
                    </p>
                </div>
            </motion.section>

            <motion.section
                className="aurel-product-bottom"
                initial={shouldReduceMotion ? false : { opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
            >
                <p>THE AUREL PHILOSOPHY</p>
                <h2>Made to be <em>kept.</em></h2>
                <span>Thoughtfully chosen. Designed to stay.</span>
            </motion.section>
        </main>
    );
}

export default ProductDetails;
