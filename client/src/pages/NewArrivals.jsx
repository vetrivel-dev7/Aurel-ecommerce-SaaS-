
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';

import { getAllProducts } from '../service/productServices';
import Navbar from '../pages/Navbar';

import './NewArrivals.css';

const hotDeals = [
    {
        title: 'The Tailored Edit',
        description: 'Refined silhouettes for every occasion.',
        image: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=900&q=85'
    },
    {
        title: 'Everyday Elegance',
        description: 'Timeless pieces, thoughtfully selected.',
        image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=900&q=85'
    },
    {
        title: 'The Shoe Collection',
        description: 'An understated finishing touch.',
        image: 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=900&q=85'
    },
    {
        title: 'The Occasion Edit',
        description: 'Made for moments worth remembering.',
        image: 'https://images.unsplash.com/photo-1539008835657-9e8e9680c956?w=900&q=85'
    }
];

const revealUp = {
    hidden: { opacity: 0, y: 45 },
    visible: {
        opacity: 1,
        y: 0,
        transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] }
    }
};

const staggerContainer = {
    hidden: {},
    visible: {
        transition: {
            staggerChildren: 0.12
        }
    }
};

function NewArrivals() {
    const navigate = useNavigate();
    const { storeSlug } = useParams();

    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const isStorePage = Boolean(storeSlug);

    const homePath = isStorePage
        ? `/store/${storeSlug}`
        : '/home';

    const productsPath = isStorePage
        ? `/store/${storeSlug}#products`
        : '/home#products';

    const openProduct = (productId) => {
        navigate(
            isStorePage
                ? `/store/${storeSlug}/products/${productId}`
                : `/products/${productId}`
        );
    };

    const getImageUrl = (image) => {
        if (!image) return '';

        const IMAGE_BASE_URL = import.meta.env.PROD
            ? 'https://aurel-ecommerce-saas.onrender.com'
            : 'http://localhost:5000';

        if (image.startsWith('data:') || image.startsWith('blob:')) {
            return image;
        }

        if (image.startsWith('http://localhost:5000')) {
            return image.replace('http://localhost:5000', IMAGE_BASE_URL);
        }

        if (image.startsWith('http://') || image.startsWith('https://')) {
            return image;
        }

        return `${IMAGE_BASE_URL}/${image.replace(/^\/+/, '')}`;
    };

    useEffect(() => {
        let isMounted = true;

        const fetchProducts = async () => {
            try {
                setLoading(true);
                setError('');

                const response = await getAllProducts(storeSlug || null);

                const productList = Array.isArray(response)
                    ? response
                    : response?.products || [];

                const sortedProducts = [...productList].sort((a, b) => {
                    const dateA = new Date(
                        a.created_at || a.createdAt || 0
                    ).getTime();

                    const dateB = new Date(
                        b.created_at || b.createdAt || 0
                    ).getTime();

                    if (dateA && dateB && dateA !== dateB) {
                        return dateB - dateA;
                    }

                    return Number(b.id || 0) - Number(a.id || 0);
                });

                if (isMounted) {
                    setProducts(sortedProducts);
                }
            } catch (err) {
                console.error('New arrivals error:', err);

                if (isMounted) {
                    setError('Unable to load the latest collection. Please try again.');
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        };

        fetchProducts();
        window.scrollTo({ top: 0, behavior: 'instant' });

        return () => {
            isMounted = false;
        };
    }, [storeSlug]);

    return (
        <main className="aurel-new-page">

            <Navbar />

            {/* HERO */}

            <section className="aurel-new-hero">

                <motion.div
                    className="aurel-new-hero-image"
                    initial={{ scale: 1.12 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 2, ease: 'easeOut' }}
                >
                    <img
                        src="https://images.unsplash.com/photo-1525507119028-ed4c629a60a3?w=2000&q=90"
                        alt="AUREL latest collection"
                    />

                    <span>THE AUREL COLLECTION — 2026</span>
                </motion.div>

                <motion.div
                    className="aurel-new-hero-content"
                    initial="hidden"
                    animate="visible"
                    variants={staggerContainer}
                >
                    <motion.p
                        className="aurel-new-eyebrow"
                        variants={revealUp}
                    >
                        THE LATEST FROM AUREL
                    </motion.p>

                    <motion.h1 variants={revealUp}>
                        New arrivals.
                        <br />
                        <em>New perspectives.</em>
                    </motion.h1>

                    <motion.p variants={revealUp}>
                        Discover thoughtfully selected pieces that
                        bring together timeless design, refined details
                        and effortless expression.
                    </motion.p>

                    <motion.a
                        href="#new-products"
                        variants={revealUp}
                        whileHover={{ x: 7 }}
                    >
                        DISCOVER THE COLLECTION
                        <span>↗</span>
                    </motion.a>
                </motion.div>

            </section>

            {/* NEW ARRIVALS */}

            <section
                className="aurel-new-products"
                id="new-products"
            >
                <motion.div
                    className="aurel-new-section-heading"
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.25 }}
                    variants={revealUp}
                >
                    <div>
                        <p className="aurel-new-eyebrow">
                            JUST ARRIVED
                        </p>

                        <h2>
                            Freshly <em>considered.</em>
                        </h2>

                        <p>
                            A considered selection of our latest arrivals.
                        </p>
                    </div>

                    <span>
                        {products.length.toString().padStart(2, '0')} PIECES
                    </span>
                </motion.div>

                {loading ? (
                    <div className="aurel-new-status">
                        Discovering the latest collection...
                    </div>
                ) : error ? (
                    <div className="aurel-new-status">
                        {error}
                    </div>
                ) : products.length === 0 ? (
                    <div className="aurel-new-status">
                        New arrivals are coming soon.
                    </div>
                ) : (
                    <motion.div
                        className="aurel-new-product-grid"
                        variants={staggerContainer}
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, amount: 0.08 }}
                    >
                        {products.slice(0, 8).map((product, index) => (
                            <motion.article
                                className="aurel-new-product-card"
                                key={product.id}
                                variants={revealUp}
                                custom={index}
                            >

                                <motion.button
                                    type="button"
                                    className="aurel-new-product-image"
                                    onClick={() => openProduct(product.id)}
                                    initial="rest"
                                    whileHover="hover"
                                >
                                    {product.image_url ? (
                                        <motion.img
                                            src={getImageUrl(product.image_url)}
                                            alt={product.name}
                                            variants={{
                                                rest: { scale: 1 },
                                                hover: { scale: 1.045 }
                                            }}
                                            transition={{ duration: 0.7, ease: 'easeOut' }}
                                        />
                                    ) : (
                                        <span>IMAGE COMING SOON</span>
                                    )}

                                    <motion.span
                                        className="aurel-new-discover"
                                        variants={{
                                            rest: { opacity: 0, y: 12 },
                                            hover: { opacity: 1, y: 0 }
                                        }}
                                        transition={{ duration: 0.3 }}
                                    >
                                        DISCOVER ↗
                                    </motion.span>
                                </motion.button>


                                <div className="aurel-new-product-info">
                                    <p>
                                        {product.category_name || 'AUREL EDIT'}
                                    </p>

                                    <h3
                                        onClick={() => openProduct(product.id)}
                                    >
                                        {product.name}
                                    </h3>

                                    <span>
                                        ₹{Number(product.price || 0).toLocaleString('en-IN')}
                                    </span>
                                </div>
                            </motion.article>
                        ))}
                    </motion.div>
                )}

                {!loading && products.length > 8 && (
                    <motion.div
                        className="aurel-new-view-all"
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                    >
                        <Link to={productsPath}>
                            VIEW FULL COLLECTION ↗
                        </Link>
                    </motion.div>
                )}
            </section>

            {/* HOT DEALS */}

            {(!storeSlug || storeSlug === 'aurel') && (
                <section className="aurel-hot-deals">

                    <motion.div
                        className="aurel-hot-heading"
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true }}
                        variants={revealUp}
                    >
                        <div>
                            <p className="aurel-new-eyebrow">
                                THE SPECIAL SELECTION
                            </p>

                            <h2>
                                Exceptional finds.
                                <br />
                                <em>Special moments.</em>
                            </h2>

                            <p>
                                Explore selected edits from the AUREL collection.
                            </p>
                        </div>

                        <span>THE EDIT — 01</span>
                    </motion.div>

                    <motion.div
                        className="aurel-hot-grid"
                        variants={staggerContainer}
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, amount: 0.1 }}
                    >
                        {hotDeals.map((deal, index) => (
                            <motion.article
                                className="aurel-hot-card"
                                key={deal.title}
                                variants={revealUp}
                                whileHover={{ y: -8 }}
                                transition={{ duration: 0.4 }}
                            >

                                <div className="aurel-hot-image">

                                    <motion.img
                                        src={deal.image}
                                        alt={deal.title}
                                        whileHover={{ scale: 1.045 }}
                                        transition={{ duration: 0.7, ease: 'easeOut' }}
                                    />

                                    <span className="aurel-hot-number">
                                        0{index + 1}
                                    </span>

                                    <motion.span
                                        className="aurel-hot-overlay"
                                        initial={{ opacity: 0, scale: 0.8, y: 15 }}
                                        whileInView={{ opacity: 1, scale: 1, y: 0 }}
                                        viewport={{ once: true }}
                                        transition={{
                                            delay: 0.35 + index * 0.12,
                                            duration: 0.6,
                                            ease: 'easeOut'
                                        }}
                                    >
                                        25% OFF
                                    </motion.span>

                                </div>


                                <div className="aurel-hot-info">
                                    <div>
                                        <h3>{deal.title}</h3>
                                        <p>{deal.description}</p>
                                    </div>

                                    <span>↗</span>
                                </div>
                            </motion.article>
                        ))}
                    </motion.div>

                </section>
            )}

            {/* DEAL MARQUEE */}

            {(!storeSlug || storeSlug === 'aurel') && (
                <div className="aurel-deal-marquee">
                    <motion.div
                        className="aurel-deal-marquee-track"
                        animate={{ x: ['0%', '-50%'] }}
                        transition={{
                            duration: 18,
                            ease: 'linear',
                            repeat: Infinity
                        }}
                    >
                        {Array.from({ length: 4 }).map((_, index) => (
                            <span key={index}>
                                SPECIAL SELECTION
                                <i>✳</i>
                                25% OFF
                                <i>✳</i>
                                AUREL EXCLUSIVE
                                <i>✳</i>
                            </span>
                        ))}
                    </motion.div>
                </div>
            )}

            {/* FIRST ORDER OFFER */}

            {(!storeSlug || storeSlug === 'aurel') && (
                <section className="aurel-first-offer">

                    <motion.div
                        className="aurel-first-offer-image"
                        initial={{ opacity: 0, scale: 1.06 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        transition={{ duration: 1.1 }}
                    >
                        <img
                            src="https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=1200&q=90"
                            alt="AUREL first order collection"
                        />
                    </motion.div>

                    <motion.div
                        className="aurel-first-offer-content"
                        initial={{ opacity: 0, x: 45 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.9 }}
                    >
                        <p>AN INVITATION TO DISCOVER</p>

                        <h2>
                            Your first order.
                            <br />
                            A little more <em>special.</em>
                        </h2>

                        <div className="aurel-first-offer-discount">
                            <strong>50%</strong>
                            <span>OFF</span>
                        </div>

                        <p className="aurel-first-offer-note">
                            A warm welcome to the world of AUREL.
                            Discover pieces worth keeping.
                        </p>

                        <Link to={productsPath}>
                            EXPLORE THE COLLECTION ↗
                        </Link>

                        <span className="aurel-offer-disclaimer">
                            DISPLAY OFFER — NOT APPLIED AT CHECKOUT
                        </span>
                    </motion.div>

                </section>
            )}


            {/* AUREL PREMIUM FOOTER */}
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

        </main>
    );
}

export default NewArrivals;
