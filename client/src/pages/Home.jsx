
import React, { useEffect, useState, useRef, lazy, Suspense } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { logoutUser } from '../service/authService';
import { getAllProducts, addToCart } from '../service/productServices';
import { addToWishlist } from '../service/wishlistService';
import { getAllCategories } from '../service/categoryService';
import { AnimatePresence, motion } from "framer-motion";
import { getStoreBySlug } from '../service/storeService';
import Navbar from "../pages/Navbar";
import './Home.css';
const AurelHeroScene = lazy(() => import("../components/AurelHeroScene"));


function Home() {
    const navigate = useNavigate();
    const { storeSlug } = useParams();
    const openProduct = (productId) => {
        navigate(
            storeSlug
                ? `/store/${storeSlug}/products/${productId}`
                : `/products/${productId}`
        );
    };

    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [storeUnavailable, setStoreUnavailable] = useState(false);
    const [error, setError] = useState('');
    const [cartMessage, setCartMessage] = useState('');
    const [addingProductId, setAddingProductId] = useState(null);
    const [categories, setCategories] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [introComplete, setIntroComplete] = useState(false);
    const [showWelcomePopup, setShowWelcomePopup] = useState(false);
    const [welcomeMessage, setWelcomeMessage] = useState('');
    const [activeTestimonial, setActiveTestimonial] = useState(0);
    const [clickedWishlistIds, setClickedWishlistIds] = useState([]);
    const storyStatsRef = useRef(null);

    const testimonials = [
        {
            name: "Olivia Bennett",
            role: "AUR​EL CUSTOMER",
            image:
                "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&w=400&q=85",
            quote:
                "Every piece feels thoughtfully chosen. The quality, fit and timeless details make getting dressed feel effortless.",
        },
        {
            name: "James Anderson",
            role: "AUREL CUSTOMER",
            image:
                "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=85",
            quote:
                "I love the simplicity of the collection. The pieces feel refined, versatile and easy to style every day.",
        },
        {
            name: "Sophia Williams",
            role: "AUREL CUSTOMER",
            image:
                "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=85",
            quote:
                "A beautiful balance of modern design and everyday comfort. AUREL has become one of my favourite style destinations.",
        },
    ];

    const showNextTestimonial = () => {
        setActiveTestimonial((current) =>
            (current + 1) % testimonials.length
        );
    };

    const showPreviousTestimonial = () => {
        setActiveTestimonial((current) =>
            (current - 1 + testimonials.length) % testimonials.length
        );
    };

    useEffect(() => {
        if (sessionStorage.getItem("welcomePopupPending") !== "true") {
            return;
        }

        const role = localStorage.getItem("role");

        let message = "";

        if (role === "store_owner") {
            message = storeSlug === "aurel"
                ? "Welcome AUREL Admin"
                : storeSlug === "urban-wear"
                    ? "Welcome Urban Wear Owner"
                    : "";
        } else if (role === "user") {
            const currentStore = storeSlug || "aurel";

            message = currentStore === "aurel"
                ? "Explore Our AUREL"
                : currentStore === "urban-wear"
                    ? "Explore Our Urban Wear"
                    : "";
        }

        if (message) {
            setWelcomeMessage(message);
            setShowWelcomePopup(true);
            sessionStorage.removeItem("welcomePopupPending");
        }
    }, [storeSlug]);


    useEffect(() => {
        const timer = window.setTimeout(() => {
            setIntroComplete(true);
        }, 2500);

        return () => window.clearTimeout(timer);
    }, []);

    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-visible');
                        observer.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.12 }
        );

        document.querySelectorAll('.aurel-reveal').forEach((element) => {
            observer.observe(element);
        });

        return () => observer.disconnect();
    }, [loading, products.length, selectedCategory, searchTerm]);

    useEffect(() => {
        const fetchProducts = async () => {
            setLoading(true);
            setStoreUnavailable(false);

            try {
                if (storeSlug) {
                    await getStoreBySlug(storeSlug);
                }

                const data = await getAllProducts(storeSlug || null);
                setProducts(data);
            } catch (err) {
                if (storeSlug && err.response?.status === 404) {
                    setStoreUnavailable(true);
                    return;
                }

                setError(
                    err.response?.data?.message ||
                    'Unable to load products'
                );
            } finally {
                setLoading(false);
            }
        };

        fetchProducts();
    }, [storeSlug]);

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const data = await getAllCategories(storeSlug || null);
                setCategories(data.categories || []);
            } catch (err) {
                console.error('Unable to load categories', err);
            }
        };

        fetchCategories();
    }, [storeSlug]);





    useEffect(() => {
        const section = storyStatsRef.current;

        // Store loading mudiyum varaikkum wait pannum
        if (loading || storeUnavailable || !section) return;

        const counters = section.querySelectorAll("[data-count]");

        if (!counters.length) return;

        let animationFrames = [];

        const startCounters = () => {
            counters.forEach((counter) => {
                const target = Number(counter.dataset.count);
                const suffix = counter.dataset.suffix || "";
                const decimals = Number(counter.dataset.decimals || 0);
                const format = counter.dataset.format === "true";

                if (!Number.isFinite(target)) return;

                const duration = 2000;
                const startTime = performance.now();

                const updateCounter = (currentTime) => {
                    const progress = Math.min(
                        (currentTime - startTime) / duration,
                        1
                    );

                    const easedProgress = 1 - Math.pow(1 - progress, 4);

                    let value = (target * easedProgress).toFixed(decimals);

                    if (format) {
                        value = Number(value).toLocaleString("en-IN");
                    }

                    counter.textContent = value + suffix;

                    if (progress < 1) {
                        const frameId = requestAnimationFrame(updateCounter);
                        animationFrames.push(frameId);
                    }
                };

                const frameId = requestAnimationFrame(updateCounter);
                animationFrames.push(frameId);
            });
        };

        const observer = new IntersectionObserver(
            (entries) => {
                if (entries.some((entry) => entry.isIntersecting)) {
                    startCounters();
                    observer.disconnect();
                }
            },
            { threshold: 0.1 }
        );

        observer.observe(section);

        return () => {
            observer.disconnect();

            animationFrames.forEach((id) => {
                cancelAnimationFrame(id);
            });
        };

    }, [loading, storeUnavailable, storeSlug]);



    const filteredProducts = products.filter((product) => {
        const matchesCategory = selectedCategory
            ? String(product.category_id) === selectedCategory
            : true;

        const matchesSearch = product.name
            .toLowerCase()
            .includes(searchTerm.toLowerCase());

        return matchesCategory && matchesSearch;
    });

    const handleAddToCart = async (productId) => {
        setCartMessage('');
        setAddingProductId(productId);

        try {
            const data = await addToCart(productId, 1);

            setCartMessage(data.message || 'Added to your shopping bag');

            setTimeout(() => {
                setCartMessage('');
            }, 3000);

        } catch (error) {
            setCartMessage(
                error.response?.data?.message ||
                'Unable to add product to cart'
            );
        } finally {
            setAddingProductId(null);
        }
    };

    const handleAddToWishlist = async (productId) => {
        try {
            const data = await addToWishlist(productId);

            setCartMessage(
                data.message || "Product added to wishlist successfully"
            );
        } catch (error) {
            setCartMessage(
                error.response?.data?.message ||
                "Unable to add product to wishlist"
            );
        }

        window.setTimeout(() => {
            setCartMessage("");
        }, 3000);
    };

    const handleLogout = () => {
        logoutUser();
        navigate('/login', { replace: true });
    };

    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    if (storeSlug && loading) {
        return <div>Loading store...</div>;
    }
    if (storeSlug && storeUnavailable) {
        return (
            <div className="store-error-page">
                <div className="store-error-card">

                    <div className="store-error-illustration">
                        <svg
                            viewBox="0 0 240 170"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                        >
                            <path d="M48 70L62 32H178L192 70"
                                stroke="#292929" strokeWidth="2" />

                            <path d="M48 70H192V145H48V70Z"
                                stroke="#292929" strokeWidth="2" />

                            <path d="M40 70H200L190 94H50L40 70Z"
                                fill="#E8E3DA" stroke="#292929" strokeWidth="2" />

                            <path d="M70 94V145M170 94V145"
                                stroke="#292929" strokeWidth="2" />

                            <path d="M91 145V108H149V145"
                                stroke="#292929" strokeWidth="2" />

                            <path d="M105 108L135 138M135 108L105 138"
                                stroke="#B17A63" strokeWidth="2.5"
                                strokeLinecap="round" />

                            <circle cx="190" cy="38" r="17"
                                fill="#F2EDE5" stroke="#B17A63"
                                strokeWidth="1.5" />

                            <path d="M183 38H197M190 31V45"
                                stroke="#B17A63" strokeWidth="1.5"
                                strokeLinecap="round" />
                        </svg>
                    </div>

                    <span className="store-error-label">
                        STORE CONNECTION
                    </span>

                    <h1>This Store Is Unavailable</h1>

                    <p>
                        The store you're trying to visit is currently
                        inactive or temporarily unavailable.
                        Please try again later.
                    </p>

                    <span className="store-error-divider"></span>

                    <button
                        className="store-error-button"
                        onClick={() => navigate('/')}
                    >
                        Back to Homepage <span>↗</span>
                    </button>

                    <span className="store-error-code">ERROR 404</span>

                </div>
            </div>
        );
    }

    return (
        <div className="aurel-page">

            {showWelcomePopup && introComplete && (
                <div className="aurel-welcome-overlay">
                    <div className="aurel-welcome-card">
                        <button
                            className="aurel-welcome-close"
                            onClick={() => setShowWelcomePopup(false)}
                            aria-label="Close"
                        >
                            ×
                        </button>

                        <p className="aurel-welcome-label">WELCOME</p>

                        <h2>{welcomeMessage}</h2>

                        <button
                            className="aurel-welcome-continue"
                            onClick={() => setShowWelcomePopup(false)}
                        >
                            CONTINUE ↗
                        </button>
                    </div>
                </div>
            )}

            {!introComplete && (
                <div className="aurel-intro">
                    <div className="aurel-intro-logo">AUREL</div>
                    <span className="aurel-intro-caption">
                        THE ART OF REFINED LIVING
                    </span>
                </div>
            )}

            {introComplete && (
                <>

                    {/* ANNOUNCEMENT BAR */}
                    <div className="aurel-announcement">
                        <p>
                            Free shipping on orders over $75 — no code needed.
                            <a href="#products">Shop now ↗</a>
                        </p>
                    </div>



                    {/* AUREL PREMIUM NAVBAR */}
                    <Navbar introComplete={introComplete} />
                </>
            )}



            {/* AUREL CINEMATIC HERO */}
            <motion.section
                className="aurel-hero"
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 1.4, ease: [0.2, 0.7, 0.2, 1] }}
            >
                {/* BACKGROUND IMAGE */}
                <motion.div
                    className="aurel-hero-image"
                    initial={{ scale: 1.14 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 5, ease: "easeOut" }}
                />

                <div className="aurel-hero-overlay" />

                <Suspense fallback={null}>
                    <AurelHeroScene />
                </Suspense>

                {/* FRAME DETAILS */}
                <div className="aurel-hero-frame">
                    <span className="aurel-frame-corner aurel-frame-top-left" />
                    <span className="aurel-frame-corner aurel-frame-top-right" />
                    <span className="aurel-frame-corner aurel-frame-bottom-left" />
                    <span className="aurel-frame-corner aurel-frame-bottom-right" />
                </div>

                {/* SIDE LABEL */}
                <motion.div
                    className="aurel-hero-side-label"
                    initial={{ opacity: 0, y: 25 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 1.5, duration: 1 }}
                >
                    <span>THE AUREL JOURNAL</span>
                    <span className="aurel-side-line" />
                    <span>EST. IN ELEGANCE</span>
                </motion.div>

                {/* MAIN CONTENT */}
                <div className="aurel-hero-content">
                    <motion.p
                        className="aurel-hero-eyebrow"
                        initial={{ opacity: 0, y: 25, letterSpacing: "0.6em" }}
                        animate={{ opacity: 1, y: 0, letterSpacing: "0.3em" }}
                        transition={{ delay: 0.8, duration: 1.1 }}
                    >
                        A STUDY IN TIMELESS ELEGANCE
                    </motion.p>

                    <motion.h1
                        initial={{ opacity: 0, y: 45, filter: "blur(12px)" }}
                        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                        transition={{ delay: 1.1, duration: 1.3, ease: "easeOut" }}
                    >
                        Less, but
                        <br />
                        <em>exceptional.</em>
                    </motion.h1>

                    <motion.p
                        className="aurel-hero-description"
                        initial={{ opacity: 0, y: 25 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 1.6, duration: 1 }}
                    >
                        Discover pieces chosen with intention.
                        Made to be lived in, loved and remembered.
                    </motion.p>

                    <motion.button
                        className="aurel-hero-button"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        whileHover={{ scale: 1.04 }}
                        whileTap={{ scale: 0.97 }}
                        transition={{ delay: 1.9, duration: 0.8 }}
                        onClick={() =>
                            document.getElementById("products")?.scrollIntoView({
                                behavior: "smooth",
                            })
                        }
                    >
                        <span className="aurel-button-text">EXPLORE THE COLLECTION</span>
                        <span className="aurel-button-arrow">↗</span>
                    </motion.button>
                </div>

                {/* BOTTOM INFORMATION */}
                <motion.div
                    className="aurel-hero-bottom"
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 2.2, duration: 1 }}
                >
                    <div className="aurel-hero-bottom-left">
                        <span>CURATED FOR MODERN LIVING</span>
                        <span className="aurel-bottom-divider" />
                        <span>TIMELESS BY DESIGN</span>
                    </div>

                    <div className="aurel-hero-scroll">
                        <span>SCROLL TO DISCOVER</span>
                        <span className="aurel-scroll-line" />
                    </div>

                    <span className="aurel-hero-number">01 — 04</span>
                </motion.div>
            </motion.section>



            {/* AUREL BRAND PHILOSOPHY */}

            <motion.section
                className="aurel-philosophy"
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.2 }}
                variants={{
                    hidden: {},
                    visible: {
                        transition: {
                            staggerChildren: 0.18
                        }
                    }
                }}
            >
                <motion.div
                    className="aurel-philosophy-heading"
                    variants={{
                        hidden: { opacity: 0, y: 45 },
                        visible: {
                            opacity: 1,
                            y: 0,
                            transition: { duration: 0.9, ease: "easeOut" }
                        }
                    }}
                >
                    <p className="aurel-eyebrow">THE WORLD OF AUREL</p>

                    <h2>
                        A considered approach to
                        <br />
                        <em>timeless fashion.</em>
                    </h2>

                    <p className="aurel-philosophy-description">
                        Beyond trends, beyond seasons. Discover a world
                        shaped by thoughtful choices and lasting elegance.
                    </p>
                </motion.div>

                <div className="aurel-values-grid">

                    {[
                        {
                            number: "01",
                            icon: "✧",
                            title: "Timeless Design",
                            description:
                                "Thoughtfully selected styles that move beyond passing trends."
                        },
                        {
                            number: "02",
                            icon: "◇",
                            title: "Premium Craftsmanship",
                            description:
                                "Attention to detail in every piece, from fabric to finish."
                        },
                        {
                            number: "03",
                            icon: "✳",
                            title: "Thoughtful Selection",
                            description:
                                "A curated collection chosen with quality and intention."
                        },
                        {
                            number: "04",
                            icon: "⌑",
                            title: "Everyday Elegance",
                            description:
                                "Effortless pieces designed to become part of your everyday."
                        }
                    ].map((item) => (
                        <motion.article
                            className="aurel-value-card"
                            key={item.number}
                            variants={{
                                hidden: { opacity: 0, y: 55 },
                                visible: {
                                    opacity: 1,
                                    y: 0,
                                    transition: {
                                        duration: 0.85,
                                        ease: [0.22, 1, 0.36, 1]
                                    }
                                }
                            }}
                            whileHover={{ y: -8 }}
                        >
                            <div className="aurel-value-top">
                                <span className="aurel-value-number">
                                    {item.number}
                                </span>

                                <span className="aurel-value-icon">
                                    {item.icon}
                                </span>
                            </div>

                            <div className="aurel-value-content">
                                <h3>{item.title}</h3>
                                <p>{item.description}</p>
                            </div>

                            <span className="aurel-value-line"></span>
                        </motion.article>
                    ))}

                </div>

                <motion.div
                    className="aurel-philosophy-footer"
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 1, delay: 0.5 }}
                >
                    <span>LESS, BUT EXCEPTIONAL.</span>
                    <span>THE AUREL PHILOSOPHY</span>
                </motion.div>

            </motion.section>





            {/* AUREL EDITORIAL COLLECTION */}
            <section id="categories" className="aurel-explore-section">

                <motion.div
                    className="aurel-explore-heading"
                    initial={{ opacity: 0, y: 35 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.3 }}
                    transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                >
                    <p className="aurel-eyebrow">DISCOVER YOUR STYLE</p>

                    <h2>
                        Explore the <em>Collection.</em>
                    </h2>

                    <p>
                        Distinctive pieces for every expression of style.
                    </p>
                </motion.div>

                <motion.div
                    className="aurel-explore-grid"
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.12 }}
                    variants={{
                        hidden: {},
                        visible: {
                            transition: {
                                staggerChildren: 0.13,
                            },
                        },
                    }}
                >
                    {categories.map((category, index) => {

                        const key = category.name.toLowerCase().trim();

                        const categoryImages = {
                            outerwear:
                                "https://a.mktgcdn.com/p/ge8DKBEdWMKnjidOi-OwN9W4lYuZMEHCcBUVRZUOXN0/4450x4450.jpg",

                            outwear:
                                "https://a.mktgcdn.com/p/ge8DKBEdWMKnjidOi-OwN9W4lYuZMEHCcBUVRZUOXN0/4450x4450.jpg",

                            tops:
                                "https://compass-media.vogue.it/photos/61386e95d8d96d5c6f5cc9c6/1%3A1/w_837%2Ch_837%2Cc_limit/camicia%20bianca%20donna%20ports%2000002.jpeg",

                            dresses:
                                "https://elizabethanthonyhouston.com/cdn/shop/files/25PFRG61105.IVY_4_be70467a-85d0-4f2d-8cc1-64c8abc3f157_700x.png?v=1773260203",

                            bags:
                                "https://images.media.io/ai-prompts/gemini-ai-handbag-19.jpg",

                            shoes:
                                "https://www.minititle.com/_next/image?q=90&url=https%3A%2F%2Fspaces.minititle.com%2Fuploads%2Fwork%2FIMG_7794_Final_RGB.jpg&w=1920",

                            accessories:
                                "https://cdn.shopify.com/s/files/1/0008/7215/3145/files/CENDRE-03_copy_483x.jpg?v=1711954286",

                            bottoms:
                                "https://www.twpclothing.com/cdn/shop/products/TWP_SHOOT2_LOOKS_1649edit_1_1014x1354.jpg?v=1681495090",

                            bottom:
                                "https://www.twpclothing.com/cdn/shop/products/TWP_SHOOT2_LOOKS_1649edit_1_1014x1354.jpg?v=1681495090",
                        };

                        const descriptions = {
                            outerwear: "Layered pieces that complete every look.",
                            outwear: "Layered pieces that complete every look.",
                            tops: "Everyday essentials designed for style.",
                            dresses: "Easy silhouettes for day to night looks.",
                            bags: "Functional designs with timeless appeal.",
                            shoes: "Style-forward comfort for every step.",
                            accessories: "Finishing touches to elevate your look.",
                            bottoms: "Comfortable fits made to move with you.",
                            bottom: "Comfortable fits made to move with you.",
                        };

                        const image = categoryImages[key] || categoryImages.tops;

                        const description =
                            descriptions[key] ||
                            "Discover thoughtfully selected styles.";

                        return (
                            <motion.button
                                type="button"
                                key={category.id}
                                className={`aurel-explore-card ${index === 2 ? "aurel-explore-wide" : ""
                                    }`}
                                variants={{
                                    hidden: {
                                        opacity: 0,
                                        y: 45,
                                    },
                                    visible: {
                                        opacity: 1,
                                        y: 0,
                                        transition: {
                                            duration: 0.85,
                                            ease: [0.22, 1, 0.36, 1],
                                        },
                                    },
                                }}
                                whileHover={{
                                    y: -7,
                                    transition: {
                                        duration: 0.35,
                                        ease: "easeOut",
                                    },
                                }}
                                onClick={() => {
                                    setSelectedCategory(String(category.id));

                                    document.getElementById("products")?.scrollIntoView({
                                        behavior: "smooth",
                                    });
                                }}
                                aria-label={`Explore ${category.name} collection`}
                            >
                                <div className="aurel-explore-image">

                                    <motion.img
                                        src={image}
                                        alt={`${category.name} collection`}
                                        loading="lazy"
                                        draggable={false}
                                        whileHover={{ scale: 1.075 }}
                                        transition={{
                                            duration: 1.1,
                                            ease: [0.22, 1, 0.36, 1],
                                        }}
                                    />

                                    <div className="aurel-explore-overlay" />

                                    <span className="aurel-explore-index">
                                        {String(index + 1).padStart(2, "0")}
                                    </span>

                                    <span className="aurel-explore-arrow">
                                        ↗
                                    </span>

                                    <div className="aurel-explore-info">
                                        <p className="aurel-explore-label">
                                            AUREL COLLECTION
                                        </p>

                                        <h3>{category.name}</h3>

                                        <p className="aurel-explore-description">
                                            {description}
                                        </p>
                                    </div>

                                </div>
                            </motion.button>
                        );
                    })}
                </motion.div>

                <motion.div
                    className="aurel-explore-footer"
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.8, delay: 0.3 }}
                >
                    <span>CURATED WITH INTENTION</span>
                    <span className="aurel-explore-footer-line" />
                    <span>DESIGNED TO LAST</span>
                </motion.div>

            </section>





            {/* ABOUT AUREL */}
            <motion.section
                id="about"
                className="aurel-about-section"
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.2 }}
            >

                {/* ABOUT STORY */}

                <motion.div
                    className="aurel-about-content"
                    variants={{
                        hidden: { opacity: 0, y: 45 },
                        visible: {
                            opacity: 1,
                            y: 0,
                            transition: {
                                duration: 1.1,
                                ease: [0.22, 1, 0.36, 1],
                            },
                        },
                    }}
                >

                    <p className="aurel-eyebrow">— ABOUT AUREL —</p>

                    <h2>
                        AUREL brings together elevated essentials and statement pieces
                        you'll actually wear. Each collection is curated for fit,
                        comfort, and versatility.

                        <span>
                            {" "}So, you can style it once and keep reaching for it again.
                            From weekday basics to weekend looks, we keep it modern,
                            minimal, and easy to mix.
                        </span>
                    </h2>

                </motion.div>


                {/* EDITORIAL IMAGES */}

                <motion.div
                    className="aurel-about-bottom"
                    variants={{
                        hidden: {},
                        visible: {
                            transition: {
                                staggerChildren: 0.18,
                                delayChildren: 0.2,
                            },
                        },
                    }}
                >

                    <div className="aurel-about-images">

                        {[
                            {
                                src: "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=900&q=85",
                                alt: "AUREL fashion editorial",
                            },
                            {
                                src: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=900&q=85",
                                alt: "AUREL curated wardrobe",
                            },
                            {
                                src: "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=900&q=85",
                                alt: "AUREL modern fashion",
                            },
                        ].map((image, index) => (

                            <motion.div
                                key={index}
                                className={`aurel-about-image aurel-about-image-${index + 1}`}
                                variants={{
                                    hidden: {
                                        opacity: 0,
                                        y: 55,
                                    },
                                    visible: {
                                        opacity: 1,
                                        y: 0,
                                        transition: {
                                            duration: 1,
                                            ease: [0.22, 1, 0.36, 1],
                                        },
                                    },
                                }}
                                whileHover={{
                                    y: -8,
                                    transition: { duration: 0.4 },
                                }}
                            >

                                <motion.img
                                    src={image.src}
                                    alt={image.alt}
                                    loading="lazy"
                                    whileHover={{ scale: 1.06 }}
                                    transition={{
                                        duration: 1,
                                        ease: [0.22, 1, 0.36, 1],
                                    }}
                                />

                            </motion.div>

                        ))}

                    </div>


                    {/* COLLECTION BUTTON */}

                    <motion.button
                        type="button"
                        className="aurel-about-button"
                        variants={{
                            hidden: {
                                opacity: 0,
                                y: 25,
                            },
                            visible: {
                                opacity: 1,
                                y: 0,
                                transition: {
                                    duration: 0.8,
                                    ease: "easeOut",
                                },
                            },
                        }}
                        whileHover={{ y: -4 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={() =>
                            document.getElementById("products")?.scrollIntoView({
                                behavior: "smooth",
                            })
                        }
                    >
                        EXPLORE OUR COLLECTION

                        <span>↗</span>

                    </motion.button>

                </motion.div>

            </motion.section>





            {/* AUREL BRAND STORY & STATISTICS */}
            <motion.section
                className="aurel-story-section"
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.15 }}
            >

                {/* BRAND STORY */}

                <div className="aurel-story-main">

                    {/* LEFT IMAGE */}

                    <motion.div
                        className="aurel-story-image aurel-story-image-left"
                        variants={{
                            hidden: { opacity: 0, x: -45 },
                            visible: {
                                opacity: 1,
                                x: 0,
                                transition: { duration: 1, ease: [0.22, 1, 0.36, 1] },
                            },
                        }}
                    >
                        <motion.img
                            src="https://images.unsplash.com/photo-1614252369475-531eba835eb1?auto=format&fit=crop&w=800&q=85"
                            alt="AUREL premium leather footwear"
                            loading="lazy"
                            whileHover={{ scale: 1.06 }}
                            transition={{ duration: 1 }}
                        />
                    </motion.div>


                    {/* CENTER CONTENT */}

                    <motion.div
                        className="aurel-story-content"
                        variants={{
                            hidden: { opacity: 0, y: 40 },
                            visible: {
                                opacity: 1,
                                y: 0,
                                transition: {
                                    duration: 1.1,
                                    delay: 0.15,
                                    ease: [0.22, 1, 0.36, 1],
                                },
                            },
                        }}
                    >
                        <p className="aurel-eyebrow">— THE AUREL STORY —</p>

                        <h2>
                            Timeless modern style,
                            <br />
                            made <em>effortless</em> daily.
                        </h2>

                        <p className="aurel-story-description">
                            AUREL curates elevated essentials you can wear on repeat,
                            designed for comfort, clean silhouettes, and effortless styling.
                            From weekday essentials to weekend looks, our pieces are made
                            to fit your routine and your wardrobe.
                        </p>

                        <span className="aurel-story-signature">
                            AUREL — BEYOND THE ORDINARY
                        </span>
                    </motion.div>


                    {/* RIGHT IMAGE */}

                    <motion.div
                        className="aurel-story-image aurel-story-image-right"
                        variants={{
                            hidden: { opacity: 0, x: 45 },
                            visible: {
                                opacity: 1,
                                x: 0,
                                transition: { duration: 1, delay: 0.25, ease: [0.22, 1, 0.36, 1] },
                            },
                        }}
                    >
                        <motion.img
                            src="https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=800&q=85"
                            alt="AUREL premium leather handbag"
                            loading="lazy"
                            whileHover={{ scale: 1.06 }}
                            transition={{ duration: 1 }}
                        />
                    </motion.div>

                </div>


                {/* STATISTICS */}

                <motion.div
                    className="aurel-story-stats"
                    ref={storyStatsRef}
                    variants={{
                        hidden: {},
                        visible: {
                            transition: {
                                staggerChildren: 0.15,
                                delayChildren: 0.35,
                            },
                        },
                    }}
                >

                    {[
                        {
                            count: "120",
                            suffix: "K+",
                            decimals: undefined,
                            format: undefined,
                            description: "Happy Customers Worldwide",
                        },
                        {
                            count: "48",
                            suffix: "H",
                            decimals: undefined,
                            format: undefined,
                            description: "Fast Order Dispatch",
                        },
                        {
                            count: "1500",
                            suffix: "+",
                            decimals: undefined,
                            format: "true",
                            description: "Curated Premium Products",
                        },
                        {
                            count: "4.8",
                            suffix: "/5",
                            decimals: "1",
                            format: undefined,
                            description: "Customer Rating",
                        },
                    ].map((stat, index) => (

                        <motion.div
                            key={index}
                            className="aurel-story-stat"
                            variants={{
                                hidden: { opacity: 0, y: 30 },
                                visible: {
                                    opacity: 1,
                                    y: 0,
                                    transition: {
                                        duration: 0.8,
                                        ease: [0.22, 1, 0.36, 1],
                                    },
                                },
                            }}
                        >
                            <h3>
                                <span
                                    data-count={stat.count}
                                    data-suffix={stat.suffix}
                                    data-decimals={stat.decimals}
                                    data-format={stat.format}
                                >
                                    0
                                </span>
                            </h3>

                            <p>{stat.description}</p>

                        </motion.div>

                    ))}

                </motion.div>

            </motion.section>




            {/* AUREL EDITORIAL COLLECTION */}
            <section id="products" className="aurel-collection">

                {/* SECTION INTRO */}
                <motion.div
                    className="aurel-collection-heading"
                    initial={{ opacity: 0, y: 35, filter: "blur(8px)" }}
                    whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    viewport={{ once: true, amount: 0.3 }}
                    transition={{ duration: 0.9, ease: "easeOut" }}
                >
                    <p className="aurel-eyebrow">THE AUREL EDIT — 01</p>

                    <h2>
                        Pieces to <em>live in.</em>
                    </h2>

                    <p>
                        A considered wardrobe. Designed to stay with you.
                    </p>
                </motion.div>

                {/* FILTERS */}
                <div className="aurel-collection-toolbar">

                    <div className="aurel-collection-filter">
                        <span>EXPLORE BY</span>

                        <select
                            value={selectedCategory}
                            onChange={(e) => setSelectedCategory(e.target.value)}
                        >
                            <option value="">All Categories</option>

                            {categories.map((category) => (
                                <option key={category.id} value={category.id}>
                                    {category.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="aurel-collection-search">
                        <input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder="Find something exceptional..."
                        />
                        <span>⌕</span>
                    </div>

                    <p className="aurel-collection-count">
                        {filteredProducts.length} PIECES
                    </p>

                </div>

                {/* STATUS MESSAGES */}
                {cartMessage && (
                    <div className="aurel-cart-toast">
                        <span className="aurel-toast-check">✓</span>
                        <span>{cartMessage}</span>
                    </div>
                )}

                {loading && (
                    <p className="aurel-status">Curating your collection...</p>
                )}

                {error && (
                    <p className="aurel-status">{error}</p>
                )}

                {!loading && !error && products.length === 0 && (
                    <p className="aurel-status">No products available.</p>
                )}

                {!loading && !error && products.length > 0 && filteredProducts.length === 0 && (
                    <p className="aurel-status">No matching pieces found.</p>
                )}

                {/* EDITORIAL PRODUCT GRID */}
                {!loading && !error && filteredProducts.length > 0 && (
                    <div className="aurel-editorial-grid">

                        {filteredProducts.map((product, index) => (
                            <React.Fragment key={product.id}>

                                <motion.div
                                    className="aurel-editorial-item"
                                    initial={{
                                        opacity: 0,
                                        y: 35,
                                        filter: "blur(8px)",
                                    }}
                                    whileInView={{
                                        opacity: 1,
                                        y: 0,
                                        filter: "blur(0px)",
                                    }}
                                    viewport={{ once: true, amount: 0.12 }}
                                    transition={{
                                        duration: 0.8,
                                        delay: (index % 4) * 0.09,
                                        ease: "easeOut",
                                    }}
                                >

                                    <article className="aurel-editorial-card">

                                        {/* PRODUCT IMAGE */}
                                        <div className="aurel-editorial-image">

                                            {product.image_url ? (
                                                <img
                                                    src={
                                                        product.image_url?.startsWith('http://localhost:5000')
                                                            ? product.image_url.replace(
                                                                'http://localhost:5000',
                                                                'https://aurel-ecommerce-saas.onrender.com'
                                                            )
                                                            : product.image_url
                                                    }
                                                    alt={product.name}
                                                    loading="lazy"
                                                />
                                            ) : (
                                                <span className="aurel-editorial-placeholder">
                                                    IMAGE COMING SOON
                                                </span>
                                            )}

                                            <span className="aurel-editorial-image-index">
                                                0{index + 1}
                                            </span>

                                            <span className="aurel-editorial-stock">
                                                {product.stock > 0 ? "AVAILABLE" : "SOLD OUT"}
                                            </span>

                                        </div>

                                        {/* PRODUCT DETAILS */}
                                        <div className="aurel-editorial-info">

                                            <div className="aurel-editorial-details">

                                                <p className="aurel-editorial-category">
                                                    {product.category_name}
                                                </p>

                                                <h3 className="aurel-editorial-name">
                                                    {product.name}
                                                </h3>

                                                <p className="aurel-editorial-description">
                                                    {product.description}
                                                </p>

                                            </div>

                                            <div className="aurel-editorial-price">
                                                ₹{Number(product.price).toLocaleString("en-IN")}
                                            </div>

                                        </div>

                                        {/* PRODUCT ACTIONS */}
                                        <div className="aurel-editorial-actions">

                                            <button
                                                className="aurel-editorial-cart"
                                                onClick={() => openProduct(product.id)}
                                                disabled={product.stock <= 0}
                                            >
                                                {product.stock <= 0 ? "OUT OF STOCK" : "BUY NOW"}
                                            </button>

                                            <button
                                                className={`aurel-editorial-wishlist ${clickedWishlistIds.includes(product.id) ? "is-active" : ""
                                                    }`}
                                                onClick={() => {
                                                    handleAddToWishlist(product.id);

                                                    setClickedWishlistIds((prev) =>
                                                        prev.includes(product.id)
                                                            ? prev
                                                            : [...prev, product.id]
                                                    );
                                                }}
                                                aria-label="Add to wishlist"
                                            >
                                                {clickedWishlistIds.includes(product.id) ? "♥" : "♡"}
                                            </button>

                                            <button
                                                className="aurel-editorial-cart-icon"
                                                onClick={() => handleAddToCart(product.id)}
                                                aria-label="Add to cart"
                                                title="Add to cart"
                                                disabled={product.stock <= 0 || addingProductId === product.id}
                                            >
                                                <svg
                                                    viewBox="0 0 24 24"
                                                    width="22"
                                                    height="22"
                                                    fill="none"
                                                    stroke="currentColor"
                                                    strokeWidth="1.6"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                >
                                                    <path d="M3 3h2l2.5 12h10.8l2-8H6" />
                                                    <circle cx="9" cy="19" r="1" />
                                                    <circle cx="18" cy="19" r="1" />
                                                </svg>
                                            </button>

                                        </div>

                                    </article>

                                </motion.div>



                            </React.Fragment>
                        ))}

                    </div>
                )}

            </section>



            {/* AUREL EXCLUSIVE SELECTION */}
            <section className="aurel-offers-section">
                <div className="aurel-offers-heading aurel-reveal">
                    <p className="aurel-eyebrow">— THE AUREL EDIT —</p>
                    <h2>Exclusive <em>Selections.</em></h2>
                </div>

                <div className="aurel-offers-grid">
                    {[
                        {
                            key: "trouser",
                            name: "AUREL Tailored Wide-Leg Trousers",
                            category: "Bottoms",
                            discount: 10,
                            originalPrice: 2799,
                            keywords: ["trouser", "wide-leg", "wide leg"],
                            image: "https://images.openai.com/static-rsc-4/UHziXWclyLbY7oNR1eGagQwI_qtdjBeGrr6r0gmURplyTVLs7jMF3MqelaMDclSxh1uCi2axJ6tUt8DEdHfl_hhaepBB1pVdz5pBYjPXlajV2vp4NMfXnwDBA4kjzn6vG0EbBvUDFG2rV0oPyAQeYUfsXTNWOC-tg9mB8kc6B8E?purpose=inline"
                        },
                        {
                            key: "watch",
                            name: "AUREL Classic Minimal Watch",
                            category: "Accessories",
                            discount: 15,
                            originalPrice: 1999,
                            keywords: ["watch"],
                            image: "https://images.openai.com/static-rsc-4/L0fxCq2BtXxtH-n-1hSrwzb6QZ6l8Fgm2b1i0ulPLuRY0_p-m9qiuxJ4St1uKt7Q3-5KDDPi0-zFqnpx5XtPcE2LkCLPn_GO7YfWdurVr4MRC2e9hVWvNMTZq8Pghva0Bt9AKahBQcKY7WnB3fv3xkyos9y1J-eEDcdDP11JjPA?purpose=inline"
                        },
                        {
                            key: "sneaker",
                            name: "AUREL Minimal Leather Sneakers",
                            category: "Shoes",
                            discount: 12,
                            originalPrice: 2999,
                            keywords: ["sneaker", "shoe"],
                            image: "https://images.openai.com/static-rsc-4/WY-Cv4GvyBBaXjKY1Dp-xiPoXIWhnfoqcOhXhD0FaiHYn1fYLj5_kn2khtpYn3iG0ei4E5T6OjFXkOtkTFQ9ExjYmpPefvEBIKiHVVVYAAhsoI5gwVyBUHQIItXY-JlQ5siAJtzw5Nk77AmkiLzBeUaTOq8TKIYE4vjm2YmRVJQ?purpose=inline"
                        },
                        {
                            key: "tote",
                            name: "AUREL Everyday Leather Tote",
                            category: "Bags",
                            discount: 8,
                            originalPrice: 3499,
                            keywords: ["tote", "bag"],
                            image: "https://images.openai.com/static-rsc-4/cAiRgdcML-VqcsFxUNsBBq6mIdGC4qdJYL-b1Xq8bP8uUyD6surajiAHQA_HMz1H50WyS56qW7MSaNxASm4GI7qM5qYUnZHiWnKZnxKtpvvQ4BeLKuJom6eaFYdFZogNS_dYwmNdgC8AT4ocOm2hm-I8nd1RF85lOTXeB-ggx-Q?purpose=inline"
                        },
                    ].map((item) => {
                        const product = products.find((p) => {
                            const productName = String(p.name || "").toLowerCase();
                            return item.keywords.some((word) =>
                                productName.includes(word)
                            );
                        }) || products.find((p) =>
                            String(p.category_name || p.category || "")
                                .toLowerCase()
                                .includes(item.category.toLowerCase())
                        );

                        const originalPrice = product
                            ? Number(product.price)
                            : item.originalPrice;

                        const offerPrice = Math.round(
                            originalPrice * (1 - item.discount / 100)
                        );

                        return (
                            <article
                                key={item.key}
                                className="aurel-offer-card aurel-reveal"
                            >
                                <div
                                    className="aurel-offer-image"
                                    onClick={() => {
                                        if (product) openProduct(product.id);
                                    }}
                                    role={product ? "button" : undefined}
                                >
                                    <img
                                        src={item.image}
                                        alt={item.name}
                                        loading="lazy"
                                    />

                                    <span className="aurel-offer-badge">
                                        {item.discount}% OFF
                                    </span>
                                </div>

                                <div className="aurel-offer-info">
                                    <div className="aurel-offer-title">
                                        <h3
                                            onClick={() => {
                                                if (product) openProduct(product.id);
                                            }}
                                        >
                                            {product ? product.name : item.name}
                                        </h3>

                                        <span className="aurel-offer-category">
                                            {product?.category_name || item.category}
                                        </span>
                                    </div>

                                    <div className="aurel-offer-prices">
                                        <span className="aurel-offer-sale-price">
                                            ₹{offerPrice.toLocaleString("en-IN")}
                                        </span>

                                        <span className="aurel-offer-original-price">
                                            ₹{originalPrice.toLocaleString("en-IN")}
                                        </span>
                                    </div>
                                </div>
                            </article>
                        );
                    })}
                </div>
            </section>




            {/* AUREL PROMOTIONAL CAMPAIGNS */}
            <motion.section
                className="aurel-promo-section"
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.15 }}
                variants={{
                    hidden: {},
                    visible: {
                        transition: {
                            staggerChildren: 0.25
                        }
                    }
                }}
            >

                {/* LEFT CAMPAIGN */}
                <motion.div
                    className="aurel-promo-card aurel-promo-left"
                    variants={{
                        hidden: {
                            opacity: 0,
                            y: 70
                        },
                        visible: {
                            opacity: 1,
                            y: 0,
                            transition: {
                                duration: 1.1,
                                ease: [0.22, 1, 0.36, 1]
                            }
                        }
                    }}
                >

                    <motion.img
                        src="https://bella-sarajevo.com/cdn/shop/files/lifestyle-patio-espa-ol.webp?crop=center&height=1248&v=1776802919&width=832"
                        alt="AUREL seasonal fashion collection"
                        initial={{ scale: 1.15 }}
                        whileInView={{ scale: 1 }}
                        viewport={{ once: true }}
                        transition={{
                            duration: 2,
                            ease: [0.22, 1, 0.36, 1]
                        }}
                    />

                    <div className="aurel-promo-overlay"></div>

                    <div className="aurel-promo-content aurel-promo-left-content">

                        <motion.p
                            className="aurel-promo-eyebrow"
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.8, delay: 0.35 }}
                        >
                            — SEASONAL SELECTION —
                        </motion.p>

                        <motion.h2
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 1, delay: 0.5 }}
                        >
                            A New Season.
                            <br />
                            A New Perspective.
                        </motion.h2>

                        <motion.div
                            className="aurel-promo-bottom"
                            initial={{ opacity: 0, y: 35 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 1, delay: 0.7 }}
                        >

                            <p className="aurel-promo-highlight">10%</p>

                            <h3>Off Your First Order</h3>

                            <motion.button
                                whileHover={{
                                    backgroundColor: "#ffffff",
                                    color: "#22211f",
                                    y: -3
                                }}
                                whileTap={{ scale: 0.97 }}
                                onClick={() =>
                                    document.getElementById("products")?.scrollIntoView({
                                        behavior: "smooth"
                                    })
                                }
                            >
                                DISCOVER THE EDIT ↗
                            </motion.button>

                        </motion.div>

                    </div>
                </motion.div>


                {/* RIGHT CAMPAIGN */}
                <motion.div
                    className="aurel-promo-card aurel-promo-right"
                    variants={{
                        hidden: {
                            opacity: 0,
                            y: 70
                        },
                        visible: {
                            opacity: 1,
                            y: 0,
                            transition: {
                                duration: 1.1,
                                ease: [0.22, 1, 0.36, 1]
                            }
                        }
                    }}
                >

                    <motion.img
                        src="https://jp.maxmara.com/dam/jcr%3Ab6ef3196-4a9e-4e7c-a4fc-425ece83e170/1920x1080_RGB_MaxMara_FW25_JPC_27036_F2.jpg"
                        alt="AUREL premium fashion campaign"
                        initial={{ scale: 1.15 }}
                        whileInView={{ scale: 1 }}
                        viewport={{ once: true }}
                        transition={{
                            duration: 2.2,
                            ease: [0.22, 1, 0.36, 1]
                        }}
                    />

                    <div className="aurel-promo-overlay"></div>

                    <div className="aurel-promo-content aurel-promo-right-content">

                        <motion.p
                            className="aurel-promo-eyebrow"
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.8, delay: 0.35 }}
                        >
                            — THE AUREL EXPERIENCE —
                        </motion.p>

                        <motion.h2
                            initial={{ opacity: 0, y: 35 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 1, delay: 0.5 }}
                        >
                            Timeless
                            <br />
                            Elegance.
                        </motion.h2>

                        <motion.p
                            className="aurel-promo-subtitle"
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.9, delay: 0.7 }}
                        >
                            Thoughtful pieces. Enduring character.
                        </motion.p>

                        <motion.button
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.9, delay: 0.85 }}
                            whileHover={{
                                backgroundColor: "#ffffff",
                                color: "#22211f",
                                y: -3
                            }}
                            whileTap={{ scale: 0.97 }}
                            onClick={() =>
                                document.getElementById("products")?.scrollIntoView({
                                    behavior: "smooth"
                                })
                            }
                        >
                            START EXPLORING ↗
                        </motion.button>

                    </div>

                </motion.div>

            </motion.section>





            {/* AUREL CUSTOMER TESTIMONIALS */}
            <motion.section
                className="aurel-testimonial-section"
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.15 }}
                variants={{
                    hidden: {},
                    visible: {
                        transition: {
                            staggerChildren: 0.18
                        }
                    }
                }}
            >

                {/* HEADING */}
                <motion.div
                    className="aurel-testimonial-heading"
                    variants={{
                        hidden: { opacity: 0, y: 45 },
                        visible: {
                            opacity: 1,
                            y: 0,
                            transition: {
                                duration: 1,
                                ease: [0.22, 1, 0.36, 1]
                            }
                        }
                    }}
                >
                    <p className="aurel-eyebrow">
                        — WORDS THAT MATTER —
                    </p>

                    <h2>
                        The AUREL <em>Experience.</em>
                    </h2>

                    <p className="aurel-testimonial-subheading">
                        A few thoughts from those who appreciate timeless style.
                    </p>
                </motion.div>


                {/* TESTIMONIAL CAROUSEL */}
                <motion.div
                    className="aurel-testimonial-carousel"
                    variants={{
                        hidden: { opacity: 0, y: 35 },
                        visible: {
                            opacity: 1,
                            y: 0,
                            transition: {
                                duration: 1,
                                ease: [0.22, 1, 0.36, 1]
                            }
                        }
                    }}
                >

                    {/* PREVIOUS */}
                    <motion.button
                        className="aurel-testimonial-arrow"
                        onClick={showPreviousTestimonial}
                        aria-label="Previous testimonial"
                        whileHover={{ scale: 1.1, x: -3 }}
                        whileTap={{ scale: 0.9 }}
                    >
                        ←
                    </motion.button>


                    {/* SLIDE */}
                    <div className="aurel-testimonial-slide">

                        <AnimatePresence mode="wait">

                            <motion.div
                                key={activeTestimonial}
                                className="aurel-testimonial-content"
                                initial={{
                                    opacity: 0,
                                    y: 28,
                                    filter: "blur(8px)"
                                }}
                                animate={{
                                    opacity: 1,
                                    y: 0,
                                    filter: "blur(0px)"
                                }}
                                exit={{
                                    opacity: 0,
                                    y: -20,
                                    filter: "blur(8px)"
                                }}
                                transition={{
                                    duration: 0.7,
                                    ease: [0.22, 1, 0.36, 1]
                                }}
                            >

                                <motion.div
                                    className="aurel-testimonial-quote-mark"
                                    initial={{ opacity: 0, scale: 0.7 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    transition={{
                                        duration: 0.8,
                                        delay: 0.15
                                    }}
                                >
                                    “
                                </motion.div>

                                <h3>
                                    {testimonials[activeTestimonial].quote}
                                </h3>

                                <motion.div
                                    className="aurel-testimonial-customer"
                                    initial={{ opacity: 0, y: 18 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{
                                        duration: 0.7,
                                        delay: 0.25
                                    }}
                                >

                                    <motion.img
                                        src={testimonials[activeTestimonial].image}
                                        alt={testimonials[activeTestimonial].name}
                                        initial={{ scale: 0.8 }}
                                        animate={{ scale: 1 }}
                                        transition={{
                                            duration: 0.6,
                                            delay: 0.3
                                        }}
                                    />

                                    <div>
                                        <h4>
                                            {testimonials[activeTestimonial].name}
                                        </h4>

                                        <p>
                                            {testimonials[activeTestimonial].role}
                                        </p>
                                    </div>

                                </motion.div>

                            </motion.div>

                        </AnimatePresence>

                    </div>


                    {/* NEXT */}
                    <motion.button
                        className="aurel-testimonial-arrow"
                        onClick={showNextTestimonial}
                        aria-label="Next testimonial"
                        whileHover={{ scale: 1.1, x: 3 }}
                        whileTap={{ scale: 0.9 }}
                    >
                        →
                    </motion.button>

                </motion.div>


                {/* PAGINATION */}
                <motion.div
                    className="aurel-testimonial-pagination"
                    variants={{
                        hidden: { opacity: 0, y: 15 },
                        visible: {
                            opacity: 1,
                            y: 0,
                            transition: { duration: 0.8 }
                        }
                    }}
                >

                    {testimonials.map((item, index) => (
                        <button
                            key={index}
                            className={
                                activeTestimonial === index
                                    ? "aurel-testimonial-dot active"
                                    : "aurel-testimonial-dot"
                            }
                            onClick={() => setActiveTestimonial(index)}
                            aria-label={`Go to testimonial ${index + 1}`}
                        />
                    ))}

                </motion.div>


                {/* COUNTER */}
                <motion.p
                    className="aurel-testimonial-counter"
                    key={`counter-${activeTestimonial}`}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.5 }}
                >
                    {String(activeTestimonial + 1).padStart(2, "0")}
                    <span>/</span>
                    {String(testimonials.length).padStart(2, "0")}
                </motion.p>

            </motion.section>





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

        </div>
    );
}

export default Home;
