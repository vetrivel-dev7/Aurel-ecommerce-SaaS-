
import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import Navbar from "../pages/Navbar";

const revealUp = {
    hidden: { opacity: 0, y: 35 },
    visible: {
        opacity: 1,
        y: 0,
        transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1] },
    },
};

const staggerContainer = {
    hidden: {},
    visible: {
        transition: {
            staggerChildren: 0.13,
        },
    },
};

function Contact() {
    const [formStatus, setFormStatus] = useState("");

    const handleSubmit = (e) => {
        e.preventDefault();
        setFormStatus(
            "Your form is ready. Email delivery will be connected in the next step."
        );
    };

    return (
        <div className="aurel-contact-page">

            <Navbar />

            {/* CONTACT HERO */}
            <motion.section
                className="aurel-contact-hero"
                initial="hidden"
                animate="visible"
                variants={staggerContainer}
            >
                <motion.div
                    className="aurel-contact-hero-content"
                    variants={staggerContainer}
                >
                    <motion.p variants={revealUp}>
                        WE WOULD LOVE TO HEAR FROM YOU
                    </motion.p>

                    <motion.h1 variants={revealUp}>
                        Contact Us<span>.</span>
                    </motion.h1>

                    <motion.div variants={revealUp}>
                        <Link to="/home" className="aurel-contact-home-link">
                            ← BACK TO HOME
                        </Link>
                    </motion.div>

                    <motion.span variants={revealUp}>
                        A conversation begins with a simple hello.
                        We're here to make your AUREL experience exceptional.
                    </motion.span>
                </motion.div>
            </motion.section>

            {/* CONTACT CONTENT */}
            <main className="aurel-contact-layout">

                {/* LEFT IMAGE */}
                <motion.div
                    className="aurel-contact-image"
                    initial={{ opacity: 0, scale: 0.96 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
                >
                    <motion.img
                        src="https://media.vogue.co.uk/photos/634d313e90997ee0b0931e9c/4%3A3/w_3131%2Ch_2348%2Cc_limit/5_11_final.jpg"
                        alt="AUREL fashion editorial"
                        initial={{ scale: 1.12 }}
                        whileInView={{ scale: 1 }}
                        viewport={{ once: true }}
                        transition={{ duration: 1.8, ease: "easeOut" }}
                    />

                    <motion.div
                        className="aurel-contact-image-overlay"
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 1, delay: 0.35 }}
                    >
                        <p>THE AUREL EXPERIENCE</p>
                        <h2>Every detail<br />matters.</h2>
                    </motion.div>
                </motion.div>

                {/* RIGHT FORM */}
                <motion.section
                    className="aurel-contact-form-section"
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.15 }}
                    variants={staggerContainer}
                >
                    <motion.div
                        className="aurel-contact-form-content"
                        variants={staggerContainer}
                    >

                        <motion.p
                            className="aurel-contact-eyebrow"
                            variants={revealUp}
                        >
                            — GET IN TOUCH —
                        </motion.p>

                        <motion.h1 variants={revealUp}>
                            Let's connect<span>.</span>
                        </motion.h1>

                        <motion.p
                            className="aurel-contact-description"
                            variants={revealUp}
                        >
                            Have a question, need assistance, or simply want to say hello?
                            We'd love to hear from you.
                        </motion.p>

                        <form
                            className="aurel-contact-form"
                            onSubmit={handleSubmit}
                        >

                            <motion.div
                                className="aurel-contact-field"
                                variants={revealUp}
                            >
                                <label htmlFor="contact-name">FULL NAME</label>
                                <input
                                    id="contact-name"
                                    type="text"
                                    name="name"
                                    placeholder="Your name"
                                    required
                                />
                            </motion.div>

                            <motion.div
                                className="aurel-contact-field"
                                variants={revealUp}
                            >
                                <label htmlFor="contact-email">EMAIL ADDRESS</label>
                                <input
                                    id="contact-email"
                                    type="email"
                                    name="email"
                                    placeholder="Your email address"
                                    required
                                />
                            </motion.div>

                            <motion.div
                                className="aurel-contact-field"
                                variants={revealUp}
                            >
                                <label htmlFor="contact-subject">SUBJECT</label>
                                <input
                                    id="contact-subject"
                                    type="text"
                                    name="subject"
                                    placeholder="What is this regarding?"
                                    required
                                />
                            </motion.div>

                            <motion.div
                                className="aurel-contact-field"
                                variants={revealUp}
                            >
                                <label htmlFor="contact-message">YOUR MESSAGE</label>
                                <textarea
                                    id="contact-message"
                                    name="message"
                                    rows="5"
                                    placeholder="Write your message here..."
                                    required
                                />
                            </motion.div>

                            <motion.button
                                type="submit"
                                className="aurel-contact-submit"
                                variants={revealUp}
                                whileHover={{ y: -3 }}
                                whileTap={{ scale: 0.985 }}
                            >
                                SEND MESSAGE <span>↗</span>
                            </motion.button>

                            {formStatus && (
                                <p className="aurel-contact-status" role="status">
                                    {formStatus}
                                </p>
                            )}

                        </form>

                        <motion.div
                            className="aurel-contact-note"
                            variants={revealUp}
                        >
                            <span>WE'RE HERE TO HELP</span>
                            <p>
                                For order and product enquiries, send us a message above.
                            </p>
                        </motion.div>

                    </motion.div>
                </motion.section>

            </main>


            {/* GOOGLE MAP — THENI */}
            <motion.section
                className="aurel-contact-map"
                initial={{ opacity: 0, y: 45 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.9, ease: "easeOut" }}
            >
                <div className="aurel-contact-map-heading">
                    <p>FIND OUR LOCATION</p>
                    <h2>Visit <span>Theni.</span></h2>
                    <span>Theni, Tamil Nadu, India</span>
                </div>

                <div className="aurel-contact-map-frame">
                    <iframe
                        title="AUREL location in Theni"
                        src="https://maps.google.com/maps?q=Theni,Tamil%20Nadu,India&t=&z=13&ie=UTF8&iwloc=&output=embed"
                        loading="lazy"
                        referrerPolicy="no-referrer-when-downgrade"
                        allowFullScreen
                    />
                </div>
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

export default Contact;
