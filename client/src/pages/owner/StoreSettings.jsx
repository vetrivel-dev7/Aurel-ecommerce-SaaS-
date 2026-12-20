
import { useEffect, useState } from 'react';
import {
    getMyStore,
    updateMyStore,
} from '../../service/storeService';
import './StoreSettings.css';

function StoreSettings() {
    const [formData, setFormData] = useState({
        store_name: '',
        slug: '',
        description: '',
        logo_url: '',
        contact_email: '',
        contact_phone: '',
    });

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchStore = async () => {
            try {
                const store = await getMyStore();

                setFormData({
                    store_name: store.store_name || '',
                    slug: store.slug || '',
                    description: store.description || '',
                    logo_url: store.logo_url || '',
                    contact_email: store.contact_email || '',
                    contact_phone: store.contact_phone || '',
                });
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    'Unable to load store settings.'
                );
            } finally {
                setLoading(false);
            }
        };

        fetchStore();
    }, []);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setSaving(true);
        setMessage('');
        setError('');

        try {
            const response = await updateMyStore(formData);

            setFormData({
                store_name: response.store.store_name || '',
                slug: response.store.slug || '',
                description: response.store.description || '',
                logo_url: response.store.logo_url || '',
                contact_email: response.store.contact_email || '',
                contact_phone: response.store.contact_phone || '',
            });

            setMessage('Store settings updated successfully.');
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to update store settings.'
            );
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return <div className="store-settings-loading">Loading settings...</div>;
    }

    return (
        <div className="store-settings-page">
            <div className="store-settings-header">
                <p>STORE MANAGEMENT</p>
                <h1>Store Settings</h1>
                <span>Manage your store information and contact details.</span>
            </div>

            <form
                className="store-settings-form"
                onSubmit={handleSubmit}
            >
                <div className="store-settings-section">
                    <h2>General Information</h2>

                    <label>Store Name</label>
                    <input
                        type="text"
                        name="store_name"
                        value={formData.store_name}
                        onChange={handleChange}
                        required
                    />

                    <label>Store Slug</label>
                    <input
                        type="text"
                        name="slug"
                        value={formData.slug}
                        onChange={handleChange}
                        required
                    />

                    <label>Description</label>
                    <textarea
                        name="description"
                        value={formData.description}
                        onChange={handleChange}
                        rows="4"
                    />

                    <label>Logo URL</label>
                    <input
                        type="url"
                        name="logo_url"
                        value={formData.logo_url}
                        onChange={handleChange}
                        placeholder="https://example.com/logo.png"
                    />
                </div>

                <div className="store-settings-section">
                    <h2>Contact Information</h2>

                    <label>Contact Email</label>
                    <input
                        type="email"
                        name="contact_email"
                        value={formData.contact_email}
                        onChange={handleChange}
                    />

                    <label>Contact Phone</label>
                    <input
                        type="text"
                        name="contact_phone"
                        value={formData.contact_phone}
                        onChange={handleChange}
                    />
                </div>

                {message && (
                    <p className="store-settings-success">{message}</p>
                )}

                {error && (
                    <p className="store-settings-error">{error}</p>
                )}

                <button
                    type="submit"
                    disabled={saving}
                >
                    {saving ? 'Saving...' : 'Save Changes'}
                </button>
            </form>
        </div>
    );
}

export default StoreSettings;
