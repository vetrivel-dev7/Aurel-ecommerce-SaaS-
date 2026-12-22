
import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';

import Navbar from '../pages/Navbar';
import { getAllProducts } from '../service/productServices';
import { getAllCategories } from '../service/categoryService';

import './Categories.css';

const categoryImages = {
    outerwear:
        'https://images.unsplash.com/photo-1539533018447-63fcce2678e3?auto=format&fit=crop&w=1800&q=85',
    outwear:
        'https://images.unsplash.com/photo-1539533018447-63fcce2678e3?auto=format&fit=crop&w=1800&q=85',
    tops:
        'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1800&q=85',
    dresses:
        'https://images.unsplash.com/photo-1496747611176-843222e1e57c?auto=format&fit=crop&w=1800&q=85',
    bags:
        'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=1800&q=85',
    shoes:
        'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=1800&q=85',
    accessories:
        'https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=1800&q=85',
    bottoms:
        'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=1800&q=85',
    bottom:
        'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=1800&q=85'
};

const categoryDescriptions = {
    outerwear: 'Beautifully structured layers designed to make an impression.',
    outwear: 'Beautifully structured layers designed to make an impression.',
    tops: 'Everyday essentials, elevated through thoughtful design.',
    dresses: 'Effortless silhouettes for moments that matter.',
    bags: 'Considered details, timeless forms and everyday function.',
    shoes: 'A refined foundation for every expression of style.',
    accessories: 'The finishing touches that make a look your own.',
    bottoms: 'Versatile silhouettes designed for effortless styling.',
    bottom: 'Versatile silhouettes designed for effortless styling.'
};

const revealUp = {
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

const staggerContainer = {
    hidden: {},
    visible: {
        transition: {
            staggerChildren: 0.09
        }
    }
};

function getCategoryKey(name = '') {
    return name.toLowerCase().trim().replace(/\s+/g, '');
}

function getProductImage(imageUrl) {
    if (!imageUrl) return '';

    const IMAGE_BASE_URL = import.meta.env.PROD
        ? 'https://aurel-ecommerce-saas.onrender.com'
        : 'http://localhost:5000';

    if (
        imageUrl.startsWith('data:') ||
        imageUrl.startsWith('blob:')
    ) {
        return imageUrl;
    }

    if (
        imageUrl.startsWith('http://localhost:5000')
    ) {
        return imageUrl.replace(
            'http://localhost:5000',
            IMAGE_BASE_URL
        );
    }

    if (
        imageUrl.startsWith('http://') ||
        imageUrl.startsWith('https://')
    ) {
        return imageUrl;
    }

    return `${IMAGE_BASE_URL}/${imageUrl.replace(/^\/+/, '')}`;
}

function formatPrice(price) {
    const amount = Number(price);

    if (!Number.isFinite(amount)) {
        return price || '';
    }

    return `₹${amount.toLocaleString('en-IN')}`;
}

function Categories() {
    const navigate = useNavigate();
    const { storeSlug } = useParams();

    const [categories, setCategories] = useState([]);
    const [products, setProducts] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        let isMounted = true;

        const fetchCategoryData = async () => {
            try {
                setLoading(true);
                setError('');

                const [categoryData, productData] = await Promise.all([
                    getAllCategories(storeSlug || null),
                    getAllProducts(storeSlug || null)
                ]);

                if (!isMounted) return;

                const categoryList = Array.isArray(categoryData)
                    ? categoryData
                    : categoryData?.categories || [];

                const productList = Array.isArray(productData)
                    ? productData
                    : productData?.products || [];

                setCategories(categoryList);
                setProducts(productList);
            } catch (err) {
                console.error('Categories page loading error:', err);

                if (isMounted) {
                    setError('Unable to load categories right now. Please try again.');
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        };

        fetchCategoryData();

        return () => {
            isMounted = false;
        };
    }, [storeSlug]);

    const visibleCategories = useMemo(() => {
        if (selectedCategory === 'all') {
            return categories;
        }

        return categories.filter(
            (category) => String(category.id) === String(selectedCategory)
        );
    }, [categories, selectedCategory]);

    const getCategoryProducts = (categoryId) => {
        return products.filter(
            (product) => String(product.category_id) === String(categoryId)
        );
    };

    const scrollToCategory = (categoryId) => {
        setSelectedCategory(String(categoryId));

        window.setTimeout(() => {
            const section = document.getElementById(`category-${categoryId}`);

            if (section) {
                section.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        }, 100);
    };

    const showAllCategories = () => {
        setSelectedCategory('all');

        window.setTimeout(() => {
            const section = document.getElementById('aurel-category-list');

            if (section) {
                section.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        }, 100);
    };

    const handleProductClick = (productId) => {
        if (storeSlug) {
            navigate(`/store/${storeSlug}/products/${productId}`);
        } else {
            navigate(`/products/${productId}`);
        }
    };

    const handleCollectionClick = () => {
        if (storeSlug) {
            navigate(`/store/${storeSlug}/collections`);
        } else {
            navigate('/collections');
        }
    };

    return (
        <div className="aurel-categories-page">

            <Navbar introComplete={true} />

            {/* ANNOUNCEMENT */}
            <div className="aurel-categories-announcement">
                <p>
                    A MORE CONSIDERED WAY TO DRESS
                    <span> — DISCOVER AUREL</span>
                </p>
            </div>

            {/* HERO */}
            <section className="aurel-category-hero">

                <motion.div
                    className="aurel-category-hero-image"
                    initial={{ scale: 1.12 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 2.2, ease: 'easeOut' }}
                />

                <div className="aurel-category-hero-overlay" />

                <motion.div
                    className="aurel-category-hero-content"
                    initial="hidden"
                    animate="visible"
                    variants={{
                        hidden: {},
                        visible: {
                            transition: {
                                staggerChildren: 0.2,
                                delayChildren: 0.35
                            }
                        }
                    }}
                >
                    <motion.p variants={revealUp}>
                        THE AUREL COLLECTION
                    </motion.p>

                    <motion.h1 variants={revealUp}>
                        A world of
                        <br />
                        <em>considered</em>
                        <br />
                        essentials.
                    </motion.h1>

                    <motion.span variants={revealUp}>
                        Explore thoughtfully selected pieces, timeless
                        silhouettes and details that make everyday dressing
                        feel exceptional.
                    </motion.span>

                    <motion.button
                        variants={revealUp}
                        onClick={showAllCategories}
                        whileHover={{ y: -3 }}
                        whileTap={{ scale: 0.97 }}
                    >
                        EXPLORE CATEGORIES
                        <span>↗</span>
                    </motion.button>
                </motion.div>

                <div className="aurel-category-hero-bottom">
                    <span>TIMELESS BY DESIGN</span>
                    <span>01 — 08</span>
                </div>
            </section>

            {/* INTRO */}
            <motion.section
                className="aurel-category-intro"
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.3 }}
                variants={revealUp}
            >
                <div>
                    <p>THE ART OF SELECTION</p>

                    <h2>
                        Pieces with purpose.
                        <br />
                        <em>Style without time.</em>
                    </h2>

                    <span>
                        Discover a collection shaped around simplicity,
                        thoughtful details and the beauty of wearing
                        something well made.
                    </span>
                </div>
            </motion.section>

            {/* CATEGORY NAVIGATION */}
            <nav className="aurel-category-navigation">

                <button
                    className={selectedCategory === 'all' ? 'active' : ''}
                    onClick={showAllCategories}
                >
                    ALL CATEGORIES
                </button>

                {categories.map((category) => (
                    <button
                        key={category.id}
                        className={
                            String(selectedCategory) === String(category.id)
                                ? 'active'
                                : ''
                        }
                        onClick={() => scrollToCategory(category.id)}
                    >
                        {category.name}
                    </button>
                ))}

            </nav>

            {/* CATEGORY LIST */}
            <div
                className="aurel-category-list"
                id="aurel-category-list"
            >

                {loading ? (
                    <div className="aurel-category-status">
                        <span className="aurel-category-loader" />
                        <p>CURATING YOUR COLLECTION...</p>
                    </div>
                ) : error ? (
                    <div className="aurel-category-status">
                        <p>{error}</p>
                    </div>
                ) : categories.length === 0 ? (
                    <div className="aurel-category-status">
                        <p>No categories available at the moment.</p>
                    </div>
                ) : (
                    visibleCategories.map((category, index) => {
                        const categoryKey = getCategoryKey(category.name);
                        const featureImage =
                            categoryImages[categoryKey] ||
                            categoryImages.accessories;

                        const description =
                            categoryDescriptions[categoryKey] ||
                            'Thoughtfully selected pieces for a more considered wardrobe.';

                        const categoryProducts =
                            getCategoryProducts(category.id);

                        return (
                            <motion.section
                                className="aurel-category-section"
                                id={`category-${category.id}`}
                                key={category.id}
                                initial="hidden"
                                whileInView="visible"
                                viewport={{
                                    once: true,
                                    amount: 0.08
                                }}
                                variants={staggerContainer}
                            >

                                {/* CATEGORY HEADING */}
                                <motion.div
                                    className="aurel-category-section-heading"
                                    variants={revealUp}
                                >
                                    <div>
                                        <p>
                                            COLLECTION {String(index + 1).padStart(2, '0')}
                                        </p>

                                        <h2>{category.name}</h2>

                                        <span>{description}</span>
                                    </div>

                                    <div className="aurel-category-product-count">
                                        {String(categoryProducts.length).padStart(2, '0')} PIECES
                                    </div>
                                </motion.div>

                                {/* FEATURE IMAGE */}
                                <motion.div
                                    className="aurel-category-feature"
                                    variants={revealUp}
                                >
                                    <div className="aurel-category-feature-image">
                                        <motion.img
                                            src={featureImage}
                                            alt={`${category.name} collection`}
                                            loading="lazy"
                                            whileHover={{ scale: 1.045 }}
                                            transition={{
                                                duration: 1,
                                                ease: 'easeOut'
                                            }}
                                        />

                                        <div className="aurel-category-feature-overlay" />

                                        <div className="aurel-category-feature-text">
                                            <p>THE COLLECTION</p>
                                            <h3>
                                                {category.name}
                                                <br />
                                                <em>reimagined.</em>
                                            </h3>
                                        </div>
                                    </div>

                                    <div className="aurel-category-feature-caption">
                                        <span>AUREL — {category.name.toUpperCase()}</span>
                                        <span>THOUGHTFULLY SELECTED</span>
                                    </div>
                                </motion.div>

                                {/* PRODUCTS HEADING */}
                                <motion.div
                                    className="aurel-category-products-heading"
                                    variants={revealUp}
                                >
                                    <div>
                                        <p>DISCOVER THE EDIT</p>
                                        <h3>Selected pieces</h3>
                                    </div>

                                    <span>
                                        {String(categoryProducts.length).padStart(2, '0')} ITEMS
                                    </span>
                                </motion.div>

                                {/* PRODUCT GRID */}
                                {categoryProducts.length > 0 ? (
                                    <motion.div
                                        className="aurel-category-product-grid"
                                        variants={staggerContainer}
                                    >
                                        {categoryProducts.map((product) => {
                                            const imageUrl = getProductImage(
                                                product.image_url
                                            );

                                            const isAvailable =
                                                Number(product.stock_quantity ?? product.stock ?? 0) > 0;

                                            return (
                                                <motion.article
                                                    className="aurel-category-product-card"
                                                    key={product.id}
                                                    variants={revealUp}
                                                    whileHover={{ y: -5 }}
                                                    onClick={() =>
                                                        handleProductClick(product.id)
                                                    }
                                                >
                                                    <div className="aurel-category-product-image">

                                                        {imageUrl ? (
                                                            <motion.img
                                                                src={imageUrl}
                                                                alt={product.name}
                                                                loading="lazy"
                                                                whileHover={{ scale: 1.055 }}
                                                                transition={{
                                                                    duration: 0.75,
                                                                    ease: 'easeOut'
                                                                }}
                                                                onError={(event) => {
                                                                    event.currentTarget.style.display = 'none';
                                                                }}
                                                            />
                                                        ) : (
                                                            <span className="aurel-category-image-placeholder">
                                                                IMAGE COMING SOON
                                                            </span>
                                                        )}

                                                        <span className="aurel-category-product-stock">
                                                            {isAvailable ? 'AVAILABLE' : 'SOLD OUT'}
                                                        </span>

                                                        <motion.div
                                                            className="aurel-category-product-discover"
                                                            initial={{
                                                                opacity: 0,
                                                                y: 18
                                                            }}
                                                            whileHover={{
                                                                opacity: 1,
                                                                y: 0
                                                            }}
                                                            transition={{
                                                                duration: 0.3
                                                            }}
                                                        >
                                                            DISCOVER PIECE <span>↗</span>
                                                        </motion.div>

                                                    </div>

                                                    <div className="aurel-category-product-info">
                                                        <div>
                                                            <p>{category.name}</p>
                                                            <h4>{product.name}</h4>
                                                        </div>

                                                        <span>
                                                            {formatPrice(product.price)}
                                                        </span>
                                                    </div>
                                                </motion.article>
                                            );
                                        })}
                                    </motion.div>
                                ) : (
                                    <div className="aurel-category-empty">
                                        <p>A little space for something exceptional.</p>
                                        <span>
                                            New pieces from this collection will be arriving soon.
                                        </span>
                                    </div>
                                )}

                                <div className="aurel-category-divider" />

                            </motion.section>
                        );
                    })
                )}

            </div>

            {/* BOTTOM EDITORIAL */}
            <motion.section
                className="aurel-category-ending"
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.3 }}
                variants={staggerContainer}
            >
                <motion.p variants={revealUp}>
                    THE AUREL POINT OF VIEW
                </motion.p>

                <motion.h2 variants={revealUp}>
                    Less, but
                    <br />
                    <em>exceptional.</em>
                </motion.h2>

                <motion.span variants={revealUp}>
                    A considered collection. A lasting impression.
                    Discover pieces that feel as good today as they will tomorrow.
                </motion.span>

                <motion.button
                    variants={revealUp}
                    onClick={handleCollectionClick}
                    whileHover={{ y: -4 }}
                    whileTap={{ scale: 0.97 }}
                >
                    EXPLORE THE COLLECTION <span>↗</span>
                </motion.button>
            </motion.section>




            {/* FOOTER */}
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

        </div >
    );
}

export default Categories;
