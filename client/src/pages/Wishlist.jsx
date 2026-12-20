
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

import { addToCart } from '../service/productServices';
import { getStoreBySlug } from '../service/storeService';
import {
    getMyWishlist,
    removeWishlistProduct,
    clearMyWishlist
} from '../service/wishlistService';

const containerVariants = {
    hidden: {},
    visible: {
        transition: {
            staggerChildren: 0.12
        }
    }
};

const revealVariants = {
    hidden: {
        opacity: 0,
        y: 35
    },
    visible: {
        opacity: 1,
        y: 0,
        transition: {
            duration: 0.8,
            ease: [0.22, 1, 0.36, 1]
        }
    }
};

function Wishlist() {
    const { storeSlug } = useParams();

    const [storeId, setStoreId] = useState(null);
    const [wishlistItems, setWishlistItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState('');
    const [messageType, setMessageType] = useState('success');
    const [error, setError] = useState('');
    const [addingProductId, setAddingProductId] = useState(null);

    const showMessage = (text, type = 'success') => {
        setMessage(text);
        setMessageType(type);

        setTimeout(() => {
            setMessage('');
        }, 3000);
    };

    const fetchStore = async () => {
        try {
            const slug = storeSlug || 'aurel';
            const store = await getStoreBySlug(slug);

            setStoreId(store.id);
        } catch (error) {
            console.error('Store fetch error:', error);
            setError('Unable to load store.');
            setLoading(false);
        }
    };

    const fetchWishlist = async () => {
        try {
            const data = await getMyWishlist(storeId);
            setWishlistItems(data.wishlistItems || []);
        } catch (err) {
            setError(
                err.response?.data?.message || 'Unable to load wishlist'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        setLoading(true);
        setError('');
        setStoreId(null);
        fetchStore();
    }, [storeSlug]);

    useEffect(() => {
        if (storeId) {
            fetchWishlist();
        }
    }, [storeId]);

    const handleAddToCart = async (productId, itemStoreId) => {
        try {
            setAddingProductId(productId);

            await addToCart(productId, 1);

            await removeWishlistProduct(productId, itemStoreId);

            showMessage('Product added to your bag.');

            await fetchWishlist();
        } catch (err) {
            showMessage(
                err.response?.data?.message || 'Unable to add product to bag.',
                'error'
            );
        } finally {
            setAddingProductId(null);
        }
    };

    const handleRemove = async (productId, itemStoreId) => {
        try {
            await removeWishlistProduct(productId, itemStoreId);

            setWishlistItems((prev) =>
                prev.filter((item) => item.product_id !== productId)
            );

            showMessage('Product removed from wishlist.');
        } catch (err) {
            showMessage(
                err.response?.data?.message || 'Unable to remove product.',
                'error'
            );
        }
    };

    const handleClear = async () => {
        try {
            await clearMyWishlist(storeId);
            setWishlistItems([]);
            showMessage('Your wishlist has been cleared.');
        } catch (err) {
            showMessage(
                err.response?.data?.message || 'Unable to clear wishlist.',
                'error'
            );
        }
    };

    const formatPrice = (price) => {
        return `₹${Number(price || 0).toLocaleString('en-IN')}`;
    };

    const homePath = storeSlug
        ? `/store/${storeSlug}`
        : '/home';

    const cartPath = storeSlug
        ? `/store/${storeSlug}/cart`
        : '/store/aurel/cart';

    return (
        <div className="aurel-wishlist-page">

            {/* NAVIGATION */}

            <motion.nav
                className="aurel-wishlist-nav"
                initial={{ opacity: 0, y: -15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
            >
                <Link to={homePath} className="aurel-wishlist-logo">
                    AUREL<span>.</span>
                </Link>

                <div className="aurel-wishlist-nav-links">
                    <Link to={homePath}>HOME</Link>
                    <Link to={cartPath}>CART ↗</Link>
                </div>
            </motion.nav>

            {/* TOAST */}

            <AnimatePresence>
                {message && (
                    <motion.div
                        className={`aurel-cart-toast ${messageType === 'error' ? 'is-error' : ''
                            }`}
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{ duration: 0.35 }}
                    >
                        <span className="aurel-toast-check">
                            {messageType === 'error' ? '!' : '✓'}
                        </span>
                        {message}
                    </motion.div>
                )}
            </AnimatePresence>

            <main className="aurel-wishlist-main">

                {/* PAGE HEADING */}

                <motion.section
                    className="aurel-wishlist-heading"
                    initial="hidden"
                    animate="visible"
                    variants={containerVariants}
                >
                    <motion.p
                        className="aurel-wishlist-eyebrow"
                        variants={revealVariants}
                    >
                        YOUR PERSONAL EDIT
                    </motion.p>

                    <motion.h1 variants={revealVariants}>
                        My Wishlist
                    </motion.h1>

                    <motion.p variants={revealVariants}>
                        A considered collection of pieces you love.
                    </motion.p>

                    <motion.span
                        className="aurel-wishlist-count"
                        variants={revealVariants}
                    >
                        {wishlistItems.length} SAVED PIECES
                    </motion.span>
                </motion.section>

                {/* ERROR */}

                {error && (
                    <motion.div
                        className="aurel-wishlist-error"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                    >
                        {error}
                    </motion.div>
                )}

                {/* LOADING */}

                {loading ? (
                    <div className="aurel-wishlist-loading">
                        <div className="aurel-wishlist-spinner"></div>
                        <p>Curating your saved pieces...</p>
                    </div>
                ) : (
                    <>
                        {/* EMPTY WISHLIST */}

                        {wishlistItems.length === 0 ? (
                            <motion.div
                                className="aurel-wishlist-empty"
                                initial={{ opacity: 0, y: 30 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.8 }}
                            >
                                <span className="aurel-wishlist-empty-icon">
                                    ♡
                                </span>

                                <p className="aurel-wishlist-eyebrow">
                                    A SPACE FOR YOUR FAVOURITES
                                </p>

                                <h2>Your wishlist is waiting.</h2>

                                <p>
                                    Save the pieces that speak to you.
                                    Your personal collection begins here.
                                </p>

                                <Link to={`${homePath}#products`}>
                                    DISCOVER THE COLLECTION
                                </Link>
                            </motion.div>
                        ) : (
                            /* WISHLIST CONTENT */

                            <motion.section
                                className="aurel-wishlist-content"
                                initial="hidden"
                                animate="visible"
                                variants={containerVariants}
                            >
                                <motion.div
                                    className="aurel-wishlist-toolbar"
                                    variants={revealVariants}
                                >
                                    <span>YOUR SAVED PIECES</span>

                                    <button
                                        type="button"
                                        onClick={handleClear}
                                    >
                                        CLEAR WISHLIST
                                    </button>
                                </motion.div>

                                <div className="aurel-wishlist-grid">
                                    {wishlistItems.map((item) => {
                                        const productId = item.product_id;
                                        const itemStoreId = item.store_id;
                                        const isOutOfStock =
                                            Number(item.stock_quantity ?? item.stock ?? 0) <= 0;

                                        return (
                                            <motion.article
                                                className="aurel-wishlist-card"
                                                key={item.id}
                                                variants={revealVariants}
                                                whileHover={{ y: -5 }}
                                                transition={{ duration: 0.35 }}
                                            >
                                                <Link
                                                    to={`/store/${item.store_slug || 'aurel'
                                                        }/products/${productId}`}
                                                    className="aurel-wishlist-image"
                                                >
                                                    {item.image_url ? (
                                                        <motion.img
                                                            src={item.image_url}
                                                            alt={item.product_name || item.name || 'AUREL product'}
                                                            whileHover={{ scale: 1.05 }}
                                                            transition={{ duration: 0.8 }}
                                                        />
                                                    ) : (
                                                        <span>IMAGE UNAVAILABLE</span>
                                                    )}
                                                </Link>

                                                <div className="aurel-wishlist-details">

                                                    <div className="aurel-wishlist-product-info">
                                                        <h2>
                                                            {item.product_name || item.name}
                                                        </h2>

                                                        {item.store_name && (
                                                            <p>{item.store_name}</p>
                                                        )}

                                                        {item.description && (
                                                            <p>{item.description}</p>
                                                        )}
                                                    </div>

                                                    <div className="aurel-wishlist-price-row">
                                                        <span>
                                                            {formatPrice(item.price)}
                                                        </span>

                                                        <small>
                                                            {isOutOfStock
                                                                ? 'OUT OF STOCK'
                                                                : 'AVAILABLE'}
                                                        </small>
                                                    </div>

                                                    <button
                                                        type="button"
                                                        className="aurel-wishlist-add"
                                                        disabled={
                                                            isOutOfStock ||
                                                            addingProductId === productId
                                                        }
                                                        onClick={() =>
                                                            handleAddToCart(productId, itemStoreId)
                                                        }
                                                    >
                                                        {addingProductId === productId
                                                            ? 'ADDING...'
                                                            : 'ADD TO BAG'}
                                                    </button>

                                                    <button
                                                        type="button"
                                                        className="aurel-wishlist-remove"
                                                        onClick={() =>
                                                            handleRemove(productId, itemStoreId)
                                                        }
                                                    >
                                                        REMOVE FROM WISHLIST
                                                    </button>

                                                </div>
                                            </motion.article>
                                        );
                                    })}
                                </div>
                            </motion.section>
                        )}
                    </>
                )}
            </main>
        </div>
    );
}

export default Wishlist;
