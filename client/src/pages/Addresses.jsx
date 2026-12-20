
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import {
    getMyAddresses,
    addAddress,
    updateAddress,
    deleteAddress,
} from '../service/addressService';

const emptyForm = {
    full_name: '',
    phone: '',
    address_line: '',
    city: '',
    state: '',
    pincode: '',
};

function Addresses() {
    const [addresses, setAddresses] = useState([]);
    const [formData, setFormData] = useState(emptyForm);
    const [editingId, setEditingId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState('');
    const [messageType, setMessageType] = useState('success');

    const showMessage = (text, type = 'success') => {
        setMessage(text);
        setMessageType(type);

        setTimeout(() => {
            setMessage('');
        }, 3000);
    };

    const fetchAddresses = async () => {
        try {
            const data = await getMyAddresses();
            setAddresses(data.addresses || []);
        } catch (err) {
            showMessage(
                err.response?.data?.message ||
                'Unable to load addresses',
                'error'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAddresses();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setMessage('');
        setSaving(true);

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
        } catch (err) {
            showMessage(
                err.response?.data?.message ||
                'Unable to save address',
                'error'
            );
        } finally {
            setSaving(false);
        }
    };

    const handleEdit = (address) => {
        setFormData({
            full_name: address.full_name,
            phone: address.phone,
            address_line: address.address_line,
            city: address.city,
            state: address.state,
            pincode: address.pincode,
        });

        setEditingId(address.id);
        setMessage('');

        window.scrollTo({
            top: 0,
            behavior: 'smooth',
        });
    };

    const handleDelete = async (id) => {
        try {
            await deleteAddress(id);
            showMessage('Address deleted successfully');
            await fetchAddresses();
        } catch (err) {
            showMessage(
                err.response?.data?.message ||
                'Unable to delete address',
                'error'
            );
        }
    };

    const handleCancel = () => {
        setFormData(emptyForm);
        setEditingId(null);
        setMessage('');
    };

    if (loading) {
        return (
            <div className="aurel-address-page">
                <nav className="aurel-address-nav">
                    <Link to="/home" className="aurel-address-logo">
                        AUREL<span>.</span>
                    </Link>

                    <div className="aurel-address-nav-links">
                        <Link to="/home">HOME</Link>
                        <Link to="/cart">CART ↗</Link>
                        <Link to="/wishlist">WISHLIST</Link>
                    </div>
                </nav>

                <div className="aurel-address-loading">
                    <span className="aurel-address-spinner"></span>
                    <p>Preparing your addresses...</p>
                </div>
            </div>
        );
    }

    const fields = [
        { name: 'full_name', label: 'FULL NAME', placeholder: 'Enter full name' },
        { name: 'phone', label: 'PHONE NUMBER', placeholder: '10-digit phone number' },
        { name: 'address_line', label: 'ADDRESS', placeholder: 'House number, street, area' },
        { name: 'city', label: 'CITY', placeholder: 'Enter city' },
        { name: 'state', label: 'STATE', placeholder: 'Enter state' },
        { name: 'pincode', label: 'PINCODE', placeholder: '6-digit pincode' },
    ];

    return (
        <div className="aurel-address-page">

            {/* NAVBAR */}
            <nav className="aurel-address-nav">
                <Link to="/home" className="aurel-address-logo">
                    AUREL<span>.</span>
                </Link>

                <div className="aurel-address-nav-links">
                    <Link to="/home">HOME</Link>
                    <Link to="/cart">CART ↗</Link>
                    <Link to="/wishlist">WISHLIST</Link>
                </div>
            </nav>

            {/* TOAST MESSAGE */}
            {message && (
                <div className={`aurel-cart-toast ${messageType === 'error' ? 'is-error' : ''}`}>
                    <span className="aurel-toast-check">
                        {messageType === 'error' ? '!' : '✓'}
                    </span>
                    <span>{message}</span>
                </div>
            )}

            <main className="aurel-address-main">

                {/* PAGE HEADING */}
                <section className="aurel-address-heading">
                    <p>YOUR PERSONAL DETAILS</p>
                    <h1>My Addresses</h1>
                    <span>Manage the places where your AUREL pieces arrive.</span>
                </section>

                <div className="aurel-address-layout">

                    {/* ADDRESS FORM */}
                    <section className="aurel-address-form-section">

                        <div className="aurel-address-section-heading">
                            <p>01 — DELIVERY DETAILS</p>
                            <h2>{editingId ? 'Edit Address' : 'Add New Address'}</h2>
                        </div>

                        <form onSubmit={handleSubmit}>

                            <div className="aurel-address-fields">
                                {fields.map((field) => (
                                    <div
                                        key={field.name}
                                        className={`aurel-address-field ${field.name === 'address_line' ? 'full-width' : ''
                                            }`}
                                    >
                                        <label htmlFor={field.name}>
                                            {field.label}
                                        </label>

                                        <input
                                            id={field.name}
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

                            <div className="aurel-address-form-actions">
                                <button
                                    type="submit"
                                    className="aurel-address-save"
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
                                        onClick={handleCancel}
                                        className="aurel-address-cancel"
                                    >
                                        CANCEL
                                    </button>
                                )}
                            </div>

                        </form>
                    </section>

                    {/* SAVED ADDRESSES */}
                    <section className="aurel-address-saved-section">

                        <div className="aurel-address-section-heading">
                            <p>02 — YOUR LOCATIONS</p>
                            <h2>Saved Addresses</h2>
                        </div>

                        {addresses.length === 0 ? (
                            <div className="aurel-address-empty">
                                <span>⌖</span>
                                <h3>No saved addresses yet.</h3>
                                <p>Add your first delivery address to continue.</p>
                            </div>
                        ) : (
                            <div className="aurel-address-list">

                                {addresses.map((address, index) => (
                                    <article
                                        key={address.id}
                                        className="aurel-address-card"
                                    >
                                        <div className="aurel-address-card-top">
                                            <span>
                                                ADDRESS 0{index + 1}
                                            </span>

                                            <span className="aurel-address-pin">
                                                ⌖
                                            </span>
                                        </div>

                                        <h3>{address.full_name}</h3>

                                        <p className="aurel-address-phone">
                                            {address.phone}
                                        </p>

                                        <p className="aurel-address-card-text">
                                            {address.address_line}
                                            <br />
                                            {address.city}, {address.state}
                                            <br />
                                            {address.pincode}
                                        </p>

                                        <div className="aurel-address-card-actions">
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
                                    </article>
                                ))}

                            </div>
                        )}

                    </section>

                </div>
            </main>
        </div>
    );
}

export default Addresses;
