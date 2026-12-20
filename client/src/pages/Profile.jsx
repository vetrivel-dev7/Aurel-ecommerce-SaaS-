
import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

import { getUserProfile, logoutUser } from '../service/authService';

import {
    getMyAddresses,
    addAddress,
    updateAddress,
    deleteAddress,
} from '../service/addressService';

import './Profile.css';

const emptyForm = {
    full_name: '',
    phone: '',
    address_line: '',
    city: '',
    state: '',
    pincode: '',
};

const addressFields = [
    { name: 'full_name', label: 'FULL NAME', placeholder: 'Enter full name' },
    { name: 'phone', label: 'PHONE NUMBER', placeholder: '10-digit phone number' },
    { name: 'address_line', label: 'ADDRESS', placeholder: 'House number, street, area' },
    { name: 'city', label: 'CITY', placeholder: 'Enter city' },
    { name: 'state', label: 'STATE', placeholder: 'Enter state' },
    { name: 'pincode', label: 'PINCODE', placeholder: '6-digit pincode' },
];

const revealVariants = {
    hidden: { opacity: 0, y: 35 },
    visible: {
        opacity: 1,
        y: 0,
        transition: {
            duration: 0.8,
            ease: [0.22, 1, 0.36, 1],
        },
    },
};

const staggerVariants = {
    hidden: {},
    visible: {
        transition: {
            staggerChildren: 0.12,
        },
    },
};

function Profile() {
    const [user, setUser] = useState(null);
    const [profileLoading, setProfileLoading] = useState(true);
    const [profileError, setProfileError] = useState('');

    const [photo, setPhoto] = useState('');
    const fileInputRef = useRef(null);

    const [addresses, setAddresses] = useState([]);
    const [formData, setFormData] = useState(emptyForm);
    const [editingId, setEditingId] = useState(null);
    const [saving, setSaving] = useState(false);
    const [addressLoading, setAddressLoading] = useState(true);

    const [message, setMessage] = useState('');
    const [messageType, setMessageType] = useState('success');

    const location = useLocation();
    const navigate = useNavigate();

    const successMessage = location.state?.successMessage;

    const showMessage = (text, type = 'success') => {
        setMessage(text);
        setMessageType(type);

        window.setTimeout(() => {
            setMessage('');
        }, 3000);
    };

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const data = await getUserProfile();
                setUser(data.user || data);
            } catch (error) {
                setProfileError(
                    error.response?.data?.message ||
                    'Unable to load profile'
                );
            } finally {
                setProfileLoading(false);
            }
        };

        fetchProfile();
    }, []);

    const fetchAddresses = async () => {
        try {
            const data = await getMyAddresses();
            setAddresses(data.addresses || []);
        } catch (error) {
            showMessage(
                error.response?.data?.message ||
                'Unable to load addresses',
                'error'
            );
        } finally {
            setAddressLoading(false);
        }
    };

    useEffect(() => {
        fetchAddresses();
    }, []);

    const handleLogout = () => {
        logoutUser();
        navigate('/login', { replace: true });
    };

    const handlePhotoChange = (event) => {
        const file = event.target.files?.[0];

        if (!file) return;

        if (!file.type.startsWith('image/')) {
            showMessage('Please select a valid image', 'error');
            event.target.value = '';
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            showMessage('Image size must be below 5 MB', 'error');
            event.target.value = '';
            return;
        }

        const reader = new FileReader();

        reader.onload = () => {
            setPhoto(reader.result);
            showMessage('Profile photo updated');
        };

        reader.onerror = () => {
            showMessage('Unable to load selected photo', 'error');
        };

        reader.readAsDataURL(file);
    };

    const handleRemovePhoto = () => {
        setPhoto('');

        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }

        showMessage('Profile photo removed');
    };

    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value,
        }));
    };

    const handleAddressSubmit = async (event) => {
        event.preventDefault();

        setSaving(true);
        setMessage('');

        try {
            if (editingId) {
                await updateAddress(editingId, formData);
                showMessage('Address updated successfully');
            } else {
                await addAddress(formData);
                showMessage('Address added successfully');
            }

            setFormData(emptyForm);
            setEditingId(null);

            await fetchAddresses();
        } catch (error) {
            showMessage(
                error.response?.data?.message ||
                'Unable to save address',
                'error'
            );
        } finally {
            setSaving(false);
        }
    };

    const handleEdit = (address) => {
        setFormData({
            full_name: address.full_name || '',
            phone: address.phone || '',
            address_line: address.address_line || '',
            city: address.city || '',
            state: address.state || '',
            pincode: address.pincode || '',
        });

        setEditingId(address.id);

        document.getElementById('profile-address-form')?.scrollIntoView({
            behavior: 'smooth',
            block: 'center',
        });
    };

    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            'Are you sure you want to delete this address?'
        );

        if (!confirmed) return;

        try {
            await deleteAddress(id);
            showMessage('Address deleted successfully');

            if (editingId === id) {
                setFormData(emptyForm);
                setEditingId(null);
            }

            await fetchAddresses();
        } catch (error) {
            showMessage(
                error.response?.data?.message ||
                'Unable to delete address',
                'error'
            );
        }
    };

    const handleCancelEdit = () => {
        setFormData(emptyForm);
        setEditingId(null);
    };

    if (profileLoading) {
        return (
            <div className="aurel-profile-loading">
                <span className="aurel-profile-spinner"></span>
                <p>Preparing your AUREL account...</p>
            </div>
        );
    }

    if (profileError) {
        return (
            <div className="aurel-profile-loading">
                <p>{profileError}</p>
                <button onClick={() => window.location.reload()}>
                    TRY AGAIN
                </button>
            </div>
        );
    }

    return (
        <div className="aurel-profile-page">

            {/* TOP NAVIGATION */}
            <motion.nav
                className="aurel-profile-nav"
                initial={{ opacity: 0, y: -15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
            >
                <a href="/home" className="aurel-profile-logo">
                    AUREL<span>.</span>
                </a>

                <div className="aurel-profile-nav-links">
                    <a href="/home">HOME</a>
                    <a href="/cart">CART ↗</a>
                    <a href="/wishlist">WISHLIST</a>
                </div>
            </motion.nav>

            {/* TOAST */}
            <AnimatePresence>
                {message && (
                    <motion.div
                        className={`aurel-profile-toast ${messageType === 'error' ? 'is-error' : ''
                            }`}
                        initial={{ opacity: 0, y: -15 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -15 }}
                        transition={{ duration: 0.3 }}
                    >
                        <span className="aurel-profile-toast-icon">
                            {messageType === 'error' ? '!' : '✓'}
                        </span>
                        <span>{message}</span>
                    </motion.div>
                )}
            </AnimatePresence>

            <main className="aurel-profile-main">

                {/* PAGE HEADING */}
                <motion.section
                    className="aurel-profile-heading"
                    initial="hidden"
                    animate="visible"
                    variants={staggerVariants}
                >
                    <motion.p variants={revealVariants}>
                        THE AUREL EXPERIENCE
                    </motion.p>

                    <motion.h1 variants={revealVariants}>
                        My Profile
                    </motion.h1>

                    <motion.span variants={revealVariants}>
                        Your personal space. Everything in its place.
                    </motion.span>
                </motion.section>

                {/* PROFILE OVERVIEW */}
                <motion.section
                    className="aurel-profile-overview"
                    variants={revealVariants}
                    initial="hidden"
                    animate="visible"
                    whileHover={{ y: -3 }}
                >
                    <div className="aurel-profile-photo-area">
                        <motion.div
                            className="aurel-profile-photo"
                            whileHover={{ scale: 1.04 }}
                            transition={{ duration: 0.4 }}
                        >
                            {photo ? (
                                <img src={photo} alt="Profile preview" />
                            ) : (
                                <svg viewBox="0 0 24 24" aria-hidden="true">
                                    <circle cx="12" cy="8" r="4" />
                                    <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" />
                                </svg>
                            )}
                        </motion.div>

                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/*"
                            onChange={handlePhotoChange}
                            className="aurel-profile-file-input"
                            aria-label="Choose profile photo"
                        />
                    </div>

                    <div className="aurel-profile-user-details">
                        <p className="aurel-profile-eyebrow">
                            YOUR ACCOUNT
                        </p>

                        <h2>{user?.name || 'AUREL Member'}</h2>

                        <p className="aurel-profile-email">
                            {user?.email || 'Email not available'}
                        </p>

                        <div className="aurel-profile-photo-actions">
                            <button
                                type="button"
                                onClick={() => fileInputRef.current?.click()}
                            >
                                CHANGE PHOTO ↗
                            </button>

                            {photo && (
                                <button
                                    type="button"
                                    onClick={handleRemovePhoto}
                                    className="aurel-profile-remove-photo"
                                >
                                    REMOVE
                                </button>
                            )}
                        </div>

                        <span className="aurel-profile-photo-note">
                            JPG, PNG or WEBP · Maximum 5 MB · Temporary preview
                        </span>
                    </div>

                    <div className="aurel-profile-member-mark">
                        <span>01</span>
                        <p>MEMBER<br />ACCOUNT</p>
                    </div>
                </motion.section>

                {/* PERSONAL INFORMATION */}
                <motion.section
                    className="aurel-profile-personal"
                    variants={revealVariants}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.15 }}
                >
                    <div className="aurel-profile-section-heading">
                        <div>
                            <p>01 — ACCOUNT DETAILS</p>
                            <h2>Personal Information</h2>
                        </div>
                    </div>

                    <motion.div
                        className="aurel-profile-info-grid"
                        variants={staggerVariants}
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, amount: 0.2 }}
                    >
                        <motion.div
                            className="aurel-profile-info-item"
                            variants={revealVariants}
                            whileHover={{ y: -4 }}
                        >
                            <span>FULL NAME</span>
                            <p>{user?.name || 'Not available'}</p>
                        </motion.div>

                        <motion.div
                            className="aurel-profile-info-item"
                            variants={revealVariants}
                            whileHover={{ y: -4 }}
                        >
                            <span>EMAIL ADDRESS</span>
                            <p>{user?.email || 'Not available'}</p>
                        </motion.div>
                    </motion.div>

                    {successMessage && (
                        <p className="aurel-profile-success-message">
                            {successMessage}
                        </p>
                    )}
                </motion.section>

                {/* ADDRESS MANAGEMENT */}
                <motion.section
                    className="aurel-profile-address-section"
                    variants={revealVariants}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.1 }}
                >
                    <div className="aurel-profile-section-heading">
                        <div>
                            <p>02 — DELIVERY DETAILS</p>
                            <h2>My Addresses</h2>
                        </div>

                        <span className="aurel-profile-address-count">
                            {addresses.length} SAVED
                        </span>
                    </div>

                    <div className="aurel-profile-address-layout">

                        {/* ADD / EDIT FORM */}
                        <div
                            className="aurel-profile-address-form"
                            id="profile-address-form"
                        >
                            <div className="aurel-profile-form-heading">
                                <span>YOUR LOCATIONS</span>
                                <h3>
                                    {editingId ? 'Edit Address' : 'Add New Address'}
                                </h3>
                            </div>

                            <form onSubmit={handleAddressSubmit}>
                                <div className="aurel-profile-fields">
                                    {addressFields.map((field) => (
                                        <div
                                            key={field.name}
                                            className={`aurel-profile-field ${field.name === 'address_line'
                                                    ? 'full-width'
                                                    : ''
                                                }`}
                                        >
                                            <label htmlFor={`profile-${field.name}`}>
                                                {field.label}
                                            </label>

                                            <input
                                                id={`profile-${field.name}`}
                                                type="text"
                                                name={field.name}
                                                placeholder={field.placeholder}
                                                value={formData[field.name]}
                                                onChange={handleChange}
                                                required
                                                maxLength={
                                                    field.name === 'phone'
                                                        ? 10
                                                        : field.name === 'pincode'
                                                            ? 6
                                                            : undefined
                                                }
                                                inputMode={
                                                    field.name === 'phone' ||
                                                        field.name === 'pincode'
                                                        ? 'numeric'
                                                        : undefined
                                                }
                                                pattern={
                                                    field.name === 'phone'
                                                        ? '[0-9]{10}'
                                                        : field.name === 'pincode'
                                                            ? '[0-9]{6}'
                                                            : undefined
                                                }
                                            />
                                        </div>
                                    ))}
                                </div>

                                <div className="aurel-profile-form-actions">
                                    <button
                                        type="submit"
                                        className="aurel-profile-save-button"
                                        disabled={saving}
                                    >
                                        {saving
                                            ? 'SAVING...'
                                            : editingId
                                                ? 'UPDATE ADDRESS ↗'
                                                : 'SAVE ADDRESS ↗'}
                                    </button>

                                    {editingId && (
                                        <button
                                            type="button"
                                            className="aurel-profile-cancel-button"
                                            onClick={handleCancelEdit}
                                        >
                                            CANCEL
                                        </button>
                                    )}
                                </div>
                            </form>
                        </div>

                        {/* SAVED ADDRESSES */}
                        <div className="aurel-profile-saved-addresses">
                            <div className="aurel-profile-form-heading">
                                <span>02 — SAVED LOCATIONS</span>
                                <h3>Your Addresses</h3>
                            </div>

                            {addressLoading ? (
                                <div className="aurel-profile-address-empty">
                                    <span className="aurel-profile-spinner"></span>
                                    <p>Loading your addresses...</p>
                                </div>
                            ) : addresses.length === 0 ? (
                                <div className="aurel-profile-address-empty">
                                    <span className="aurel-profile-empty-icon">⌖</span>
                                    <h4>No saved addresses yet.</h4>
                                    <p>
                                        Add your first delivery address to get started.
                                    </p>
                                </div>
                            ) : (
                                <motion.div
                                    className="aurel-profile-address-list"
                                    variants={staggerVariants}
                                    initial="hidden"
                                    animate="visible"
                                >
                                    {addresses.map((address, index) => (
                                        <motion.article
                                            className="aurel-profile-address-card"
                                            key={address.id}
                                            variants={revealVariants}
                                            whileHover={{ y: -4 }}
                                        >
                                            <div className="aurel-profile-address-card-top">
                                                <span>
                                                    ADDRESS {String(index + 1).padStart(2, '0')}
                                                </span>
                                                <span>⌖</span>
                                            </div>

                                            <h4>{address.full_name}</h4>

                                            <p className="aurel-profile-address-phone">
                                                {address.phone}
                                            </p>

                                            <p className="aurel-profile-address-text">
                                                {address.address_line}
                                                <br />
                                                {address.city}, {address.state}
                                                <br />
                                                {address.pincode}
                                            </p>

                                            <div className="aurel-profile-address-actions">
                                                <button
                                                    type="button"
                                                    onClick={() => handleEdit(address)}
                                                >
                                                    EDIT
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() => handleDelete(address.id)}
                                                >
                                                    DELETE
                                                </button>
                                            </div>
                                        </motion.article>
                                    ))}
                                </motion.div>
                            )}
                        </div>
                    </div>
                </motion.section>

                {/* ACCOUNT ACTION */}
                <motion.section
                    className="aurel-profile-logout-section"
                    variants={revealVariants}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.3 }}
                >
                    <div>
                        <p>READY TO LEAVE?</p>
                        <h3>Sign out of your account</h3>
                    </div>

                    <button
                        type="button"
                        onClick={handleLogout}
                    >
                        LOGOUT ↗
                    </button>
                </motion.section>

            </main>

            <footer className="aurel-profile-footer">
                <span>AUREL.</span>
                <p>A considered approach to modern elegance.</p>
            </footer>
        </div>
    );
}

export default Profile;
