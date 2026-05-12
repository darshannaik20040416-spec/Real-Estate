import { useEffect, useRef, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../lib/api.js';
import { useWishlist } from '../lib/wishlist.js';
import '../styles/PropertyDetails.css';

export default function PropertyDetails() {
    const { id } = useParams();
    const [p, setP] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [showContact, setShowContact] = useState(false);
    const { has, toggle } = useWishlist();

    useEffect(() => {
        setLoading(true);
        api
            .getProperty(id)
            .then(setP)
            .catch((e) => setError(e.message))
            .finally(() => setLoading(false));
    }, [id]);

    if (loading) {
        return (
            <div className="container section">
                <div className="skeleton" style={{ height: 480, borderRadius: 22 }} />
            </div>
        );
    }
    if (error) return <div className="container section"><p className="field-error">{error}</p></div>;
    if (!p) return null;

    const gallery = (p.images && p.images.length ? p.images : [p.image]).filter(Boolean);
    const fav = has(p._id);

    return (
        <article className="container section-tight pd">
            <Link to="/properties" className="pd-back">← Back to listings</Link>

            <header className="pd-head">
                <div>
                    <span className="badge">{p.listingType === 'rent' ? 'For Rent' : 'For Sale'}</span>
                    <h1>{p.title}</h1>
                    <p className="pd-loc">📍 {p.location}</p>
                </div>
                <div className="pd-price">₹{p.price.toLocaleString('en-IN')}</div>
            </header>

            {gallery.length > 0 && <Gallery images={gallery} title={p.title} />}

            <div className="pd-grid">
                <section>
                    <h2>About this home</h2>
                    <p>{p.description || 'No description provided.'}</p>

                    <h3>Quick facts</h3>
                    <div className="pd-facts">
                        <div><strong>{p.bedrooms || 0}</strong><span>Bedrooms</span></div>
                        <div><strong>{p.bathrooms || 0}</strong><span>Bathrooms</span></div>
                        <div><strong>{p.area || 0}</strong><span>Sq ft</span></div>
                        <div><strong style={{ textTransform: 'capitalize' }}>{p.type}</strong><span>Type</span></div>
                    </div>

                    {p.amenities && p.amenities.length > 0 && (
                        <>
                            <h3>Amenities</h3>
                            <ul className="pd-amenities">
                                {p.amenities.map((a) => <li key={a}>✓ {a}</li>)}
                            </ul>
                        </>
                    )}
                </section>

                <aside className="pd-aside card">
                    <h3>Interested?</h3>
                    <p>Get in touch with the seller directly.</p>
                    {showContact && p.userId ? (
                        <div className="pd-contact">
                            <p><strong>{p.userId.name}</strong></p>
                            <p>📧 <a href={`mailto:${p.userId.email}`}>{p.userId.email}</a></p>
                        </div>
                    ) : (
                        <button className="btn btn-primary btn-block" onClick={() => setShowContact(true)}>
                            Contact Seller
                        </button>
                    )}
                    <button
                        className={`btn btn-outline btn-block ${fav ? 'is-fav' : ''}`}
                        onClick={() => toggle(p._id)}
                    >
                        {fav ? '♥ Saved to wishlist' : '♡ Add to wishlist'}
                    </button>
                </aside>
            </div>
        </article>
    );
}

/* -------- Gallery Slider (Zillow/Airbnb style) -------- */
function Gallery({ images, title }) {
    const [active, setActive] = useState(0);
    const [lightbox, setLightbox] = useState(false);
    const trackRef = useRef(null);
    const thumbsRef = useRef(null);
    const touch = useRef({ x: 0, dx: 0 });

    const len = images.length;
    const go = useCallback((i) => setActive(((i % len) + len) % len), [len]);
    const next = useCallback(() => go(active + 1), [active, go]);
    const prev = useCallback(() => go(active - 1), [active, go]);

    // keyboard navigation (only when gallery focused or lightbox open)
    useEffect(() => {
        function onKey(e) {
            if (e.key === 'ArrowRight') next();
            else if (e.key === 'ArrowLeft') prev();
            else if (e.key === 'Escape') setLightbox(false);
        }
        if (lightbox) {
            window.addEventListener('keydown', onKey);
            return () => window.removeEventListener('keydown', onKey);
        }
    }, [lightbox, next, prev]);

    // scroll active thumb into view
    useEffect(() => {
        const c = thumbsRef.current;
        if (!c) return;
        const el = c.children[active];
        if (el) el.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }, [active]);

    function onTouchStart(e) { touch.current.x = e.touches[0].clientX; touch.current.dx = 0; }
    function onTouchMove(e) { touch.current.dx = e.touches[0].clientX - touch.current.x; }
    function onTouchEnd() {
        if (touch.current.dx > 50) prev();
        else if (touch.current.dx < -50) next();
    }

    return (
        <>
            <div className="gx" aria-roledescription="carousel">
                <div
                    className="gx-stage"
                    ref={trackRef}
                    onTouchStart={onTouchStart}
                    onTouchMove={onTouchMove}
                    onTouchEnd={onTouchEnd}
                >
                    <div className="gx-track" style={{ transform: `translateX(-${active * 100}%)` }}>
                        {images.map((src, i) => (
                            <div className="gx-slide" key={src + i}>
                                <img
                                    src={src}
                                    alt={`${title} — photo ${i + 1}`}
                                    loading={i === 0 ? 'eager' : 'lazy'}
                                    onClick={() => setLightbox(true)}
                                />
                            </div>
                        ))}
                    </div>

                    {len > 1 && (
                        <>
                            <button className="gx-nav prev" onClick={prev} aria-label="Previous photo">‹</button>
                            <button className="gx-nav next" onClick={next} aria-label="Next photo">›</button>
                        </>
                    )}

                    <div className="gx-counter">{active + 1} / {len}</div>
                    <button className="gx-expand" onClick={() => setLightbox(true)} aria-label="View fullscreen">
                        ⛶ View all
                    </button>

                    {len > 1 && (
                        <div className="gx-dots">
                            {images.map((_, i) => (
                                <button
                                    key={i}
                                    className={`gx-dot ${i === active ? 'is-active' : ''}`}
                                    onClick={() => go(i)}
                                    aria-label={`Go to photo ${i + 1}`}
                                />
                            ))}
                        </div>
                    )}
                </div>

                {len > 1 && (
                    <div className="gx-thumbs" ref={thumbsRef}>
                        {images.map((src, i) => (
                            <button
                                key={src + i}
                                className={`gx-thumb ${i === active ? 'is-active' : ''}`}
                                onClick={() => go(i)}
                                aria-label={`Photo ${i + 1}`}
                            >
                                <img src={src} alt="" loading="lazy" />
                            </button>
                        ))}
                    </div>
                )}
            </div>

            {lightbox && (
                <div className="lb" role="dialog" aria-modal="true" onClick={() => setLightbox(false)}>
                    <button className="lb-close" onClick={() => setLightbox(false)} aria-label="Close">✕</button>
                    <div className="lb-counter">{active + 1} / {len}</div>
                    <div className="lb-stage" onClick={(e) => e.stopPropagation()}>
                        <img src={images[active]} alt={`${title} — photo ${active + 1}`} />
                        {len > 1 && (
                            <>
                                <button className="lb-nav prev" onClick={prev} aria-label="Previous">‹</button>
                                <button className="lb-nav next" onClick={next} aria-label="Next">›</button>
                            </>
                        )}
                    </div>
                </div>
            )}
        </>
    );
}