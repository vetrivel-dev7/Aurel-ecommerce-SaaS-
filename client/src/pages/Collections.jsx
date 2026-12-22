
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getAllProducts } from '../service/productServices';
import { getAllCategories } from '../service/categoryService';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import './Collections.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const categoryImages = {
    outerwear: 'https://images.unsplash.com/photo-1539533018447-63fcce2678e3?w=700',
    outwear: 'https://images.unsplash.com/photo-1539533018447-63fcce2678e3?w=700',
    tops: 'https://images.unsplash.com/photo-1551163943-3f6a855d1153?w=700',
    dresses: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=700',
    bags: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=700',
    shoes: 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=700',
    accessories: 'https://images.unsplash.com/photo-1611652022419-a9419f74343d?w=700',
    bottoms: 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=700',
    bottom: 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=700',
};

const revealUp = {
    hidden: { opacity: 0, y: 45 },
    visible: {
        opacity: 1,
        y: 0,
        transition: {
            duration: 1,
            ease: [0.22, 1, 0.36, 1],
        },
    },
};

function Collections() {
    const navigate = useNavigate();
    const { storeSlug } = useParams();

    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        window.scrollTo(0, 0);

        const fetchData = async () => {
            setLoading(true);
            setError('');

            try {
                const [productData, categoryData] = await Promise.all([
                    getAllProducts(storeSlug || null),
                    getAllCategories(storeSlug || null),
                ]);

                setProducts(Array.isArray(productData) ? productData : []);
                setCategories(
                    Array.isArray(categoryData)
                        ? categoryData
                        : categoryData.categories || []
                );
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    'Unable to load collections.'
                );
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [storeSlug]);

    const selectedProducts = selectedCategory
        ? products.filter(
            (product) =>
                String(product.category_id) === String(selectedCategory)
        ).slice(0, 6)
        : products.slice(0, 4);

    const activeCategory = categories.find(
        (category) => String(category.id) === String(selectedCategory)
    );

    const handleCategoryClick = (categoryId) => {
        setSelectedCategory(String(categoryId));

        setTimeout(() => {
            document.getElementById('collection-products')?.scrollIntoView({
                behavior: 'smooth',
                block: 'start',
            });
        }, 100);
    };
    const getProductImage = (imageUrl) => {
        if (!imageUrl) return '';

        const IMAGE_BASE_URL = import.meta.env.PROD
            ? 'https://aurel-ecommerce-saas.onrender.com'
            : 'http://localhost:5000';

        if (imageUrl.startsWith('data:') || imageUrl.startsWith('blob:')) {
            return imageUrl;
        }

        if (imageUrl.startsWith('http://localhost:5000')) {
            return imageUrl.replace(
                'http://localhost:5000',
                IMAGE_BASE_URL
            );
        }

        if (imageUrl.startsWith('http://') || imageUrl.startsWith('https://')) {
            return imageUrl;
        }

        return `${IMAGE_BASE_URL}/${imageUrl.replace(/^\/+/, '')}`;
    };

    const handleProductClick = (productId) => {
        navigate(
            storeSlug
                ? `/store/${storeSlug}/products/${productId}`
                : `/products/${productId}`
        );
    };

    return (
        <main className="aurel-collections-page">

            <div className="aurel-collections-announcement">
                Complimentary shipping on orders over $75
            </div>

            <Navbar />

            {/* COLLECTION HERO */}

            <motion.section
                className="aurel-collections-hero"
                initial={{ opacity: 0, y: 45 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                    duration: 1.3,
                    ease: [0.22, 1, 0.36, 1],
                }}
            >
                <motion.div
                    className="aurel-collections-hero-image"
                    initial={{ scale: 1.12 }}
                    animate={{ scale: 1 }}
                    transition={{
                        duration: 2.5,
                        ease: [0.22, 1, 0.36, 1],
                    }}
                />

                <motion.div
                    className="aurel-collections-hero-content"
                    initial={{ opacity: 0, y: 35 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                        duration: 1.1,
                        delay: 0.45,
                        ease: [0.22, 1, 0.36, 1],
                    }}
                >
                    <p>THE WORLD OF AUREL</p>

                    <h1>
                        Our <em>Collections.</em>
                    </h1>

                    <span>
                        A considered selection of pieces for every expression
                        of modern living.
                    </span>

                    <button
                        onClick={() =>
                            document.getElementById('collection-categories')
                                ?.scrollIntoView({ behavior: 'smooth' })
                        }
                    >
                        DISCOVER THE COLLECTION ↓
                    </button>
                </motion.div>

                <span className="aurel-collections-hero-index">
                    AUREL — 01
                </span>
            </motion.section>

            {/* CATEGORY CARDS */}

            <motion.section
                className="aurel-collections-categories"
                id="collection-categories"
                variants={revealUp}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.15 }}
            >
                <div className="aurel-collections-section-heading">
                    <div>
                        <p>CURATED FOR YOU</p>
                        <h2>
                            Explore <em>Categories.</em>
                        </h2>
                    </div>

                    <span>SELECT A CATEGORY TO DISCOVER MORE</span>
                </div>

                <div className="aurel-category-scroll">

                    {categories.map((category, index) => {
                        const key = category.name
                            .toLowerCase()
                            .trim()
                            .replace(/\s+/g, '');

                        const image =
                            categoryImages[key] || categoryImages.tops;

                        return (
                            <motion.button
                                type="button"
                                key={category.id}
                                className={`aurel-category-tile ${selectedCategory === String(category.id)
                                    ? 'is-selected'
                                    : ''
                                    }`}
                                onClick={() =>
                                    handleCategoryClick(category.id)
                                }
                                initial={{ opacity: 0, y: 35 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true, amount: 0.15 }}
                                whileHover={{ y: -7 }}
                                transition={{
                                    duration: 0.7,
                                    delay: index * 0.08,
                                    ease: [0.22, 1, 0.36, 1],
                                }}
                            >
                                <motion.img
                                    src={image}
                                    alt={category.name}
                                    loading="lazy"
                                    whileHover={{ scale: 1.07 }}
                                    transition={{ duration: 0.8 }}
                                />

                                <span className="aurel-category-number">
                                    0{index + 1}
                                </span>

                                <span className="aurel-category-name">
                                    {category.name}
                                    <span>↗</span>
                                </span>
                            </motion.button>
                        );
                    })}

                </div>
            </motion.section>

            {/* PRODUCTS */}

            <motion.section
                className="aurel-collections-products"
                id="collection-products"
                variants={revealUp}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.1 }}
            >
                <div className="aurel-collections-section-heading">
                    <div>
                        <p>
                            {activeCategory
                                ? 'THE SELECTED EDIT'
                                : 'AUREL HIGHLIGHTS'}
                        </p>

                        <h2>
                            {activeCategory ? (
                                <>
                                    {activeCategory.name}{' '}
                                    <em>Collection.</em>
                                </>
                            ) : (
                                <>
                                    Selected <em>Pieces.</em>
                                </>
                            )}
                        </h2>
                    </div>

                    <button
                        className="aurel-collections-reset"
                        onClick={() => setSelectedCategory('')}
                    >
                        VIEW ALL COLLECTIONS ↗
                    </button>
                </div>

                {loading && (
                    <p className="aurel-collections-status">
                        Curating your collection...
                    </p>
                )}

                {error && (
                    <p className="aurel-collections-status">
                        {error}
                    </p>
                )}

                {!loading && !error && selectedProducts.length === 0 && (
                    <p className="aurel-collections-status">
                        No products available in this category yet.
                    </p>
                )}

                <AnimatePresence mode="wait">
                    {!loading && !error && selectedProducts.length > 0 && (
                        <motion.div
                            key={selectedCategory || 'all-products'}
                            className="aurel-collections-product-grid"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.45 }}
                        >
                            {selectedProducts.map((product, index) => (
                                <motion.article
                                    className="aurel-collections-product"
                                    key={product.id}
                                    initial={{ opacity: 0, y: 35 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{
                                        duration: 0.75,
                                        delay: index * 0.1,
                                        ease: [0.22, 1, 0.36, 1],
                                    }}
                                    whileHover={{ y: -5 }}
                                    onClick={() =>
                                        handleProductClick(product.id)
                                    }
                                >
                                    <div className="aurel-collections-product-image">
                                        {product.image_url ? (
                                            <motion.img
                                                src={getProductImage(
                                                    product.image_url
                                                )}
                                                alt={product.name}
                                                loading="lazy"
                                                whileHover={{ scale: 1.045 }}
                                                transition={{
                                                    duration: 0.8,
                                                    ease: [0.22, 1, 0.36, 1],
                                                }}
                                            />
                                        ) : (
                                            <span>
                                                IMAGE COMING SOON
                                            </span>
                                        )}

                                        <span className="aurel-product-index">
                                            0{index + 1}
                                        </span>

                                        <motion.span
                                            className="aurel-product-discover"
                                            initial={{
                                                opacity: 0,
                                                y: 12,
                                            }}
                                            whileHover={{
                                                opacity: 1,
                                                y: 0,
                                            }}
                                            transition={{ duration: 0.3 }}
                                        >
                                            DISCOVER PIECE ↗
                                        </motion.span>
                                    </div>

                                    <div className="aurel-collections-product-info">
                                        <div>
                                            <p>{product.category_name}</p>
                                            <h3>{product.name}</h3>
                                        </div>

                                        <span>
                                            ₹{Number(product.price).toLocaleString('en-IN')}
                                        </span>
                                    </div>
                                </motion.article>
                            ))}
                        </motion.div>
                    )}
                </AnimatePresence>
            </motion.section>


            <footer className="aurel-footer">

                <div className="aurel-footer-top">

                    {/* NEWSLETTER */}
                    <div className="aurel-footer-newsletter">
                        <h2>Exclusive Updates, Refined Stories</h2>

                        <form
                            className="aurel-footer-email-form"
                            onSubmit={(e) => {
                                e.preventDefault();
                                const email = e.currentTarget.querySelector("input").value;
                                window.location.href = `mailto:hello@aurel.com?subject=Newsletter Subscription&body=Please subscribe ${email}`;
                            }}
                        >
                            <input
                                type="email"
                                placeholder="Type your email"
                                aria-label="Your email address"
                                required
                            />

                            <button type="submit" aria-label="Subscribe">
                                →
                            </button>
                        </form>

                        <p className="aurel-footer-newsletter-text">
                            Subscribe for the latest releases, selected collections,
                            and a truly elevated experience.
                        </p>

                        <p className="aurel-footer-copyright">
                            © 2026 AUREL. All rights reserved.
                        </p>
                    </div>

                    {/* BRAND STATEMENT */}
                    <div className="aurel-footer-right">

                        <h2 className="aurel-footer-tagline">
                            AUREL — Modern fashion essentials for effortless styling.
                        </h2>

                        <div className="aurel-footer-links">

                            <div className="aurel-footer-column">
                                <h3>Shop</h3>
                                <a href="#products">Shop all</a>
                                <a href="#products">New arrivals</a>
                                <a href="#products">Collections</a>
                                <a href="#products">Exclusive selection</a>
                            </div>

                            <div className="aurel-footer-column">
                                <h3>Company</h3>
                                <a href="#about">About</a>
                                <a href="#about">Our story</a>
                                <a href="#contact">Contact</a>
                            </div>

                            <div className="aurel-footer-column">
                                <h3>Support</h3>
                                <a href="/profile">My account</a>
                                <a href="/orders">Track your order</a>
                                <a href="/orders">Orders</a>
                                <a href="/addresses">Addresses</a>
                            </div>

                            <div className="aurel-footer-column">
                                <h3>Social Media</h3>

                                <a href="https://instagram.com" target="_blank" rel="noreferrer">
                                    Instagram
                                </a>
                                <a href="https://tiktok.com" target="_blank" rel="noreferrer">
                                    TikTok
                                </a>
                                <a href="https://pinterest.com" target="_blank" rel="noreferrer">
                                    Pinterest
                                </a>
                                <a href="https://facebook.com" target="_blank" rel="noreferrer">
                                    Facebook
                                </a>
                            </div>

                        </div>
                    </div>

                </div>

                {/* MOVING SOCIAL MEDIA STRIP */}
                <div className="aurel-footer-marquee">

                    <motion.div
                        className="aurel-footer-marquee-track"
                        animate={{ x: ["-25%", "0%"] }}
                        transition={{
                            duration: 18,
                            repeat: Infinity,
                            ease: "linear",
                        }}
                    >
                        {[1, 2, 3, 4].map((item) => (
                            <div className="aurel-footer-marquee-group" key={item}>

                                <a href="https://instagram.com" target="_blank" rel="noreferrer">
                                    <svg viewBox="0 0 24 24" aria-hidden="true">
                                        <rect x="3" y="3" width="18" height="18" rx="5" />
                                        <circle cx="12" cy="12" r="4" />
                                        <circle cx="18" cy="6" r="1" className="aurel-footer-icon-dot" />
                                    </svg>
                                    Instagram
                                </a>

                                <span className="aurel-footer-marquee-star">✳</span>

                                <a href="https://tiktok.com" target="_blank" rel="noreferrer">
                                    <svg viewBox="0 0 24 24" aria-hidden="true">
                                        <path d="M14 3v11.2a4.2 4.2 0 1 1-4-4.2" />
                                        <path d="M14 3c.5 3 2.4 4.8 5.5 5" />
                                    </svg>
                                    TikTok
                                </a>

                                <span className="aurel-footer-marquee-star">✳</span>

                                <a href="https://pinterest.com" target="_blank" rel="noreferrer">
                                    <svg viewBox="0 0 24 24" aria-hidden="true">
                                        <circle cx="12" cy="12" r="9" />
                                        <path d="M10 17l2-9c1-3 5-2 5 1 0 3-3 5-5 3" />
                                        <path d="M9 14l-1 5" />
                                    </svg>
                                    Pinterest
                                </a>

                                <span className="aurel-footer-marquee-star">✳</span>

                                <a href="https://facebook.com" target="_blank" rel="noreferrer">
                                    <svg viewBox="0 0 24 24" aria-hidden="true">
                                        <path d="M14 21v-8h3l.5-4H14V7c0-1.2.4-2 2-2h2V1.5c-.8-.1-1.8-.2-3-.2-3 0-5 1.8-5 5V9H7v4h3v8" />
                                    </svg>
                                    Facebook
                                </a>

                                <span className="aurel-footer-marquee-star">✳</span>

                            </div>
                        ))}
                    </motion.div>

                </div>

                {/* BRAND WORDMARK */}
                <div className="aurel-footer-wordmark">
                    <motion.h2
                        initial={{ opacity: 0, y: 25, filter: "blur(8px)" }}
                        whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                        viewport={{ once: true, amount: 0.4 }}
                        transition={{ duration: 1, ease: "easeOut" }}
                    >
                        AUREL.
                    </motion.h2>
                </div>

            </footer>

        </main >
    );
}

export default Collections;
