import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/Landing.css';

export default function Landing() {
    const navigate = useNavigate();
    const [form, setForm] = useState({ location: '', maxPrice: '', type: '' });

    function onSearch(e) {
        e.preventDefault();
        const params = new URLSearchParams();
        if (form.location) params.set('location', form.location);
        if (form.maxPrice) params.set('maxPrice', form.maxPrice);
        if (form.type) params.set('type', form.type);
        navigate(`/properties?${params.toString()}`);
    }

    return (
        <>
            {/* HERO */}
            <section className="hero">
                <div className="hero-overlay" />
                <div className="container hero-content fade-up">
                    <span className="badge">Premium real estate</span>
                    <h1>Find a place you'll love to call <em>home</em>.</h1>
                    <p className="hero-sub">
                        Discover thousands of verified houses, apartments, and villas — for sale or rent — across the world.
                    </p>

                    <form className="hero-search" onSubmit={onSearch}>
                        <div className="hs-field">
                            <label>Location</label>
                            <input
                                className="input"
                                placeholder="City or area"
                                value={form.location}
                                onChange={(e) => setForm({ ...form, location: e.target.value })}
                            />
                        </div>
                        <div className="hs-field">
                            <label>Max price</label>
                            <input
                                className="input"
                                type="number"
                                placeholder="Any"
                                value={form.maxPrice}
                                onChange={(e) => setForm({ ...form, maxPrice: e.target.value })}
                            />
                        </div>
                        <div className="hs-field">
                            <label>Type</label>
                            <select
                                className="select"
                                value={form.type}
                                onChange={(e) => setForm({ ...form, type: e.target.value })}
                            >
                                <option value="">Any</option>
                                <option value="house">House</option>
                                <option value="apartment">Apartment</option>
                                <option value="villa">Villa</option>
                                <option value="plot">Plot</option>
                                <option value="commercial">Commercial</option>
                            </select>
                        </div>
                        <button className="btn btn-primary hs-submit" type="submit">Search</button>
                    </form>

                    <div className="hero-cta">
                        <button className="btn btn-primary" onClick={() => navigate('/properties')}>
                            Explore Properties
                        </button>
                        <button className="btn btn-outline btn-light" onClick={() => navigate('/dashboard')}>
                            Post Property
                        </button>
                    </div>
                </div>
            </section>

            {/* FEATURES */}
            <section className="section">
                <div className="container">
                    <h2 className="section-title">Why EstateHub?</h2>
                    <div className="features">
                        {[
                            { icon: '🏡', title: 'Verified listings', desc: 'Every property is reviewed for quality and accuracy.' },
                            { icon: '⚡', title: 'Instant connect', desc: 'Reach sellers and agents in one click — no middlemen.' },
                            { icon: '🔒', title: 'Secure & private', desc: 'Your data is protected with industry-grade encryption.' },
                        ].map((f) => (
                            <div key={f.title} className="feature card">
                                <div className="feature-icon">{f.icon}</div>
                                <h3>{f.title}</h3>
                                <p>{f.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>
        </>
    );
}