import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../lib/api.js';
import { getWishlist, useWishlist } from '../lib/wishlist.js';
import PropertyCard from '../components/PropertyCard.jsx';
import '../styles/Dashboard.css';

export default function Dashboard() {
    const { user } = useAuth();
    return (
        <div className="container section-tight">
            <header className="dash-head">
                <div>
                    <span className="badge">{user.role}</span>
                    <h1>Welcome, {user.name}</h1>
                    <p>Manage your activity on EstateHub.</p>
                </div>
            </header>

            {user.role === 'seller' ? <SellerDashboard /> : <BuyerDashboard />}
        </div>
    );
}

/* ---------------- Buyer ---------------- */
function BuyerDashboard() {
    const { ids } = useWishlist();
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let alive = true;
        setLoading(true);
        Promise.all(getWishlist().map((id) => api.getProperty(id).catch(() => null)))
            .then((res) => alive && setItems(res.filter(Boolean)))
            .finally(() => alive && setLoading(false));
    }, [ids.length]);

    return (
        <>
            <section>
                <h2>Saved properties</h2>
                {loading ? (
                    <p>Loading…</p>
                ) : items.length === 0 ? (
                    <div className="empty">
                        <h3>No saved properties yet</h3>
                        <p>Tap the heart on any listing to save it for later.</p>
                        <Link to="/properties" className="btn btn-primary">Explore listings</Link>
                    </div>
                ) : (
                    <div className="grid-cards">
                        {items.map((p) => <PropertyCard key={p._id} property={p} />)}
                    </div>
                )}
            </section>

            <section style={{ marginTop: 48 }}>
                <h2>Contact history</h2>
                <div className="empty">
                    <h3>No conversations yet</h3>
                    <p>Once you contact a seller, your history will appear here.</p>
                </div>
            </section>
        </>
    );
}

/* ---------------- Seller ---------------- */
function SellerDashboard() {
    const [mine, setMine] = useState([]);
    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [form, setForm] = useState({
        title: '', price: '', location: '', description: '',
        images: [], // up to 10 image URLs
        type: 'house', listingType: 'buy',
        bedrooms: '', bathrooms: '', area: '', amenities: '',
    });
    const MAX_IMAGES = 10;

    function load() {
        setLoading(true);
        api.myProperties().then(setMine).finally(() => setLoading(false));
    }
    useEffect(load, []);

    async function submit(e) {
        e.preventDefault();
        if (!form.images.length) {
            setError('Please add at least one image.');
            return;
        }
        setBusy(true); setError('');
        try {
            await api.createProperty({
                ...form,
                image: form.images[0], // primary
                images: form.images,
                price: Number(form.price),
                bedrooms: Number(form.bedrooms || 0),
                bathrooms: Number(form.bathrooms || 0),
                area: Number(form.area || 0),
                amenities: form.amenities.split(',').map((s) => s.trim()).filter(Boolean),
            });
            setForm({
                title: '', price: '', location: '', description: '',
                images: [],
                type: 'house', listingType: 'buy',
                bedrooms: '', bathrooms: '', area: '', amenities: '',
            });
            load();
        } catch (err) {
            setError(err.message);
        } finally {
            setBusy(false);
        }
    }

    async function remove(id) {
        if (!confirm('Delete this property?')) return;
        await api.deleteProperty(id);
        load();
    }

    return (
        <div className="seller-grid">
            <section className="card seller-form">
                <h2>Add a new property</h2>
                <form onSubmit={submit}>
                    <div className="field">
                        <label>Title</label>
                        <input className="input" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
                    </div>
                    <div className="filter-row">
                        <div className="field">
                            <label>Price (Rs)</label>
                            <input className="input" type="number" required value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
                        </div>
                        <div className="field">
                            <label>Location</label>
                            <input className="input" required value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
                        </div>
                    </div>
                    <div className="filter-row">
                        <div className="field">
                            <label>Type</label>
                            <select className="select" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                                <option value="house">House</option>
                                <option value="apartment">Apartment</option>
                                <option value="villa">Villa</option>
                                <option value="plot">Plot</option>
                                <option value="commercial">Commercial</option>
                            </select>
                        </div>
                        <div className="field">
                            <label>Listing</label>
                            <select className="select" value={form.listingType} onChange={(e) => setForm({ ...form, listingType: e.target.value })}>
                                <option value="buy">For sale</option>
                                <option value="rent">For rent</option>
                            </select>
                        </div>
                    </div>
                    <div className="filter-row">
                        <div className="field"><label>Bedrooms</label><input className="input" type="number" value={form.bedrooms} onChange={(e) => setForm({ ...form, bedrooms: e.target.value })} /></div>
                        <div className="field"><label>Bathrooms</label><input className="input" type="number" value={form.bathrooms} onChange={(e) => setForm({ ...form, bathrooms: e.target.value })} /></div>
                        <div className="field"><label>Area (sqft)</label><input className="input" type="number" value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })} /></div>
                    </div>
                    <div className="field">
                        <label>Property images <span className="muted">({form.images.length}/{MAX_IMAGES})</span></label>
                        <p className="hint">Upload up to {MAX_IMAGES} photos. The first one will be the cover.</p>

                        <input
                            id="multi-img"
                            className="input file-input"
                            type="file"
                            accept="image/*"
                            multiple
                            disabled={busy || form.images.length >= MAX_IMAGES}
                            onChange={async (e) => {
                                const files = Array.from(e.target.files || []);
                                if (!files.length) return;
                                const remaining = MAX_IMAGES - form.images.length;
                                const slice = files.slice(0, remaining);
                                setError(''); setBusy(true);
                                try {
                                    const { images } = await api.uploadImages(slice);
                                    const urls = images.map((i) => i.url);
                                    setForm((f) => ({ ...f, images: [...f.images, ...urls].slice(0, MAX_IMAGES) }));
                                } catch (err) {
                                    setError(err.message);
                                } finally {
                                    setBusy(false);
                                    e.target.value = '';
                                }
                            }}
                        />

                        {form.images.length > 0 && (
                            <div className="img-grid">
                                {form.images.map((src, i) => (
                                    <div key={src + i} className={`img-tile ${i === 0 ? 'is-cover' : ''}`}>
                                        <img src={src} alt={`upload ${i + 1}`} />
                                        {i === 0 && <span className="cover-tag">Cover</span>}
                                        <div className="img-actions">
                                            {i > 0 && (
                                                <button
                                                    type="button"
                                                    title="Make cover"
                                                    onClick={() => setForm((f) => {
                                                        const arr = [...f.images];
                                                        const [m] = arr.splice(i, 1);
                                                        arr.unshift(m);
                                                        return { ...f, images: arr };
                                                    })}
                                                >★</button>
                                            )}
                                            <button
                                                type="button"
                                                title="Remove"
                                                className="danger"
                                                onClick={() => setForm((f) => ({
                                                    ...f,
                                                    images: f.images.filter((_, j) => j !== i),
                                                }))}
                                            >✕</button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                    <div className="field">
                        <label>Amenities (comma separated)</label>
                        <input className="input" placeholder="Pool, Gym, Parking" value={form.amenities} onChange={(e) => setForm({ ...form, amenities: e.target.value })} />
                    </div>
                    <div className="field">
                        <label>Description</label>
                        <textarea className="textarea" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
                    </div>
                    {error && <p className="field-error">{error}</p>}
                    <button className="btn btn-primary btn-block" disabled={busy} type="submit">
                        {busy ? 'Publishing…' : 'Publish property'}
                    </button>
                </form>
            </section>

            <section className="seller-list">
                <h2>My listings</h2>
                {loading ? (
                    <p>Loading…</p>
                ) : mine.length === 0 ? (
                    <div className="empty">
                        <h3>No listings yet</h3>
                        <p>Use the form to publish your first property.</p>
                    </div>
                ) : (
                    <div className="my-list">
                        {mine.map((p) => (
                            <div key={p._id} className="my-row card">
                                <img
                                    src={p.image || 'https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=400'}
                                    alt={p.title}
                                />
                                <div className="my-body">
                                    <h4>{p.title}</h4>
                                    <p>📍 {p.location} · ₹{p.price.toLocaleString('en-IN')}</p>
                                </div>
                                <div className="my-actions">
                                    <Link to={`/properties/${p._id}`} className="btn btn-outline">View</Link>
                                    <button className="btn btn-danger" onClick={() => remove(p._id)}>Delete</button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
}
