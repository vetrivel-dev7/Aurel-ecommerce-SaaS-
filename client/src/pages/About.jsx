
import React, { useRef } from "react";
import {
    motion,
    useScroll,
    useTransform
} from "framer-motion";
import Navbar from "../pages/Navbar";
import { Link } from "react-router-dom";

function About() {

    const ctaRef = useRef(null);

    const { scrollYProgress: ctaProgress } = useScroll({
        target: ctaRef,
        offset: ["start end", "end start"],
    });

    const ctaImageY = useTransform(
        ctaProgress,
        [0, 1],
        ["-12%", "12%"]
    );

    const revealUp = {
        hidden: {
            opacity: 0,
            y: 45
        },
        visible: {
            opacity: 1,
            y: 0,
            transition: {
                duration: 0.9,
                ease: "easeOut"
            }
        }
    };

    const staggerContainer = {
        hidden: {},
        visible: {
            transition: {
                staggerChildren: 0.15
            }
        }
    };

    return (
        <main className="aurel-about-page">

            <Navbar />

            {/* ABOUT HERO */}
            <section className="aurel-about-hero">

                <motion.div
                    className="aurel-about-hero-overlay"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 1.5 }}
                />

                <motion.div
                    className="aurel-about-hero-content"
                    initial={{ opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                        duration: 1.2,
                        delay: 0.2,
                        ease: "easeOut"
                    }}
                >
                    <p>THE STORY BEHIND THE LABEL</p>

                    <h1>About AUREL</h1>

                    <Link to="/home" className="aurel-about-home-link">
                        BACK TO HOME <span>↗</span>
                    </Link>

                    <span className="aurel-about-hero-description">
                        A considered approach to modern elegance.
                        Designed for the way you live.
                    </span>
                </motion.div>

            </section>

            {/* BRAND INTRODUCTION */}
            <motion.section
                className="aurel-about-intro"
                variants={staggerContainer}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.25 }}
            >

                <motion.p
                    className="aurel-about-eyebrow"
                    variants={revealUp}
                >
                    — OUR PHILOSOPHY —
                </motion.p>

                <motion.h2 variants={revealUp}>
                    We believe in less, but better.
                    <span> Timeless pieces. Thoughtful details.
                        A wardrobe that feels entirely your own.</span>
                </motion.h2>

                <motion.p
                    className="aurel-about-description"
                    variants={revealUp}
                >
                    AUREL brings together elevated essentials and statement pieces
                    you'll actually wear. Each collection is curated for fit,
                    comfort, and versatility — making everyday dressing feel effortless.
                </motion.p>

            </motion.section>

            {/* BRAND VALUES */}
            <motion.section
                className="aurel-about-values"
                variants={staggerContainer}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.2 }}
            >

                {[
                    {
                        icon: "◇",
                        title: "Thoughtful Design",
                        description: "Considered silhouettes and refined details made for everyday living."
                    },
                    {
                        icon: "✧",
                        title: "Everyday Elegance",
                        description: "Versatile pieces that bring a sense of ease to your personal style."
                    },
                    {
                        icon: "○",
                        title: "Timeless Style",
                        description: "A curated wardrobe designed to stay relevant beyond seasons."
                    },
                    {
                        icon: "⌁",
                        title: "Personal Expression",
                        description: "Modern essentials that leave room for your individuality."
                    }
                ].map((value) => (
                    <motion.div
                        className="aurel-about-value"
                        key={value.title}
                        variants={revealUp}
                        whileHover={{ y: -8 }}
                        transition={{ duration: 0.35 }}
                    >
                        <span className="aurel-about-value-icon">
                            {value.icon}
                        </span>

                        <h3>{value.title}</h3>

                        <p>{value.description}</p>
                    </motion.div>
                ))}

            </motion.section>

            {/* SERVICE HIGHLIGHTS */}
            <motion.section
                className="aurel-about-services"
                variants={staggerContainer}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.2 }}
            >

                {[
                    {
                        icon: "♧",
                        title: "Worldwide Delivery",
                        description: "Receive your order wherever you are."
                    },
                    {
                        icon: "□",
                        title: "Customer Care",
                        description: "We're here to help with your shopping experience."
                    },
                    {
                        icon: "♙",
                        title: "Secure Payment",
                        description: "Shop with confidence through secure checkout."
                    },
                    {
                        icon: "✧",
                        title: "Curated Collections",
                        description: "Discover pieces selected with intention."
                    }
                ].map((service) => (
                    <motion.div
                        className="aurel-about-service"
                        key={service.title}
                        variants={revealUp}
                    >
                        <span>{service.icon}</span>

                        <div>
                            <h3>{service.title}</h3>
                            <p>{service.description}</p>
                        </div>
                    </motion.div>
                ))}

            </motion.section>

            {/* OUR STORY */}
            <section className="aurel-about-story">

                <motion.div
                    className="aurel-about-story-image"
                    initial={{ opacity: 0, x: -60 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 1, ease: "easeOut" }}
                >
                    <img
                        src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1100&q=90"
                        alt="AUREL timeless fashion collection"
                    />
                </motion.div>

                <motion.div
                    className="aurel-about-story-text"
                    initial={{ opacity: 0, x: 60 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 1, delay: 0.15, ease: "easeOut" }}
                >
                    <p className="aurel-about-eyebrow">
                        01 — THE AUREL STORY
                    </p>

                    <h2>
                        Style is not about having more. It's about choosing well.
                    </h2>

                    <p>
                        AUREL was created around a simple idea: fashion should feel
                        effortless, personal and timeless. We bring together considered
                        essentials and distinctive pieces that make everyday dressing
                        feel special.
                    </p>
                </motion.div>

            </section>

            {/* OUR APPROACH */}
            <section className="aurel-about-approach">

                <motion.div
                    className="aurel-about-approach-text"
                    initial={{ opacity: 0, x: -60 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 1, ease: "easeOut" }}
                >
                    <p className="aurel-about-eyebrow">
                        02 — OUR APPROACH
                    </p>

                    <h2>Made to feel right. Designed to last.</h2>

                    <p>
                        We believe great style lives in the details. From versatile
                        silhouettes to carefully selected textures, every piece in
                        our collections is chosen to work beautifully with the rest
                        of your wardrobe.
                    </p>

                    <p>
                        Our focus is simple — thoughtful design, everyday comfort
                        and a more personal approach to modern fashion.
                    </p>
                </motion.div>

                <motion.div
                    className="aurel-about-approach-image"
                    initial={{ opacity: 0, x: 60 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 1, delay: 0.15, ease: "easeOut" }}
                >
                    <img
                        src="https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=1100&q=90"
                        alt="AUREL modern fashion editorial"
                    />
                </motion.div>

            </section>

            {/* BRAND MARQUEE */}
            <section className="aurel-about-brands">

                <motion.p
                    className="aurel-about-eyebrow"
                    variants={revealUp}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true }}
                >
                    A WORLD OF ICONIC STYLE
                </motion.p>

                <div className="aurel-brand-marquee">
                    <div className="aurel-brand-track">

                        {[1, 2].map((group) => (
                            <div className="aurel-brand-group" key={group}>

                                <span className="brand-gucci">GUCCI</span>
                                <span className="brand-prada">PRADA</span>
                                <span className="brand-chanel">CHANEL</span>
                                <span className="brand-dior">DIOR</span>
                                <span className="brand-celine">CELINE</span>
                                <span className="brand-loewe">LOEWE</span>
                                <span className="brand-bottega">BOTTEGA VENETA</span>
                                <span className="brand-saint-laurent">SAINT LAURENT</span>

                            </div>
                        ))}

                    </div>
                </div>

            </section>

            {/* OUR PROFESSIONALS */}
            <section className="aurel-about-team">

                <motion.div
                    className="aurel-about-team-heading"
                    initial={{ opacity: 0, y: 35 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.8 }}
                >
                    <p className="aurel-about-eyebrow">
                        03 — THE PEOPLE BEHIND AUREL
                    </p>

                    <h2>Our Professionals</h2>

                    <p>
                        A creative team brought together by a shared appreciation
                        for thoughtful design and timeless style.
                    </p>
                </motion.div>

                <div className="aurel-about-team-grid">

                    {[
                        {
                            name: "Creative Direction",
                            role: "Brand & Vision",
                            image: "photo-1534528741775-53994a69daeb"
                        },
                        {
                            name: "Design & Styling",
                            role: "Fashion & Curation",
                            image: "photo-1506794778202-cad84cf45f1d"
                        },
                        {
                            name: "Visual Direction",
                            role: "Photography & Art",
                            image: "photo-1531123897727-8f129e1688ce"
                        },
                        {
                            name: "Customer Experience",
                            role: "Client Relations",
                            image: "photo-1500648767791-00dcc994a43e"
                        }
                    ].map((member, index) => (
                        <motion.div
                            className="aurel-about-team-card"
                            key={member.name}
                            initial={{ opacity: 0, y: 45 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, amount: 0.15 }}
                            transition={{
                                duration: 0.8,
                                delay: index * 0.12,
                                ease: "easeOut"
                            }}
                        >
                            <div className="aurel-about-team-image">
                                <img
                                    src={`https://images.unsplash.com/${member.image}?auto=format&fit=crop&w=700&q=85`}
                                    alt={member.name}
                                    loading="lazy"
                                />
                            </div>

                            <div className="aurel-about-team-info">
                                <h3>{member.name}</h3>
                                <p>{member.role}</p>
                            </div>
                        </motion.div>
                    ))}

                </div>

            </section>

            {/* COLLECTION CTA */}
            <motion.section
                ref={ctaRef}
                className="aurel-about-cta"
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 1.1 }}
            >
                <motion.div
                    className="aurel-about-cta-bg"
                    style={{ y: ctaImageY }}
                />

                <div className="aurel-about-cta-overlay" />

                <motion.div
                    className="aurel-about-cta-content"
                    initial={{ opacity: 0, y: 40 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{
                        duration: 1,
                        delay: 0.2
                    }}
                >
                    <p>DISCOVER AUREL</p>

                    <h2>Find your own kind of elegance.</h2>

                    <Link to="/home#products">
                        EXPLORE OUR COLLECTION <span>↗</span>
                    </Link>
                </motion.div>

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

export default About;
