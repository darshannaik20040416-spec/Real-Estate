import { Link } from 'react-router-dom';
import { useWishlist } from '../lib/wishlist.js';
import '../styles/PropertyCard.css';

function formatPrice(n) {
    if (n >= 10000000) return `₹${(n / 10000000).toFixed(2)}Cr`;
    if (n >= 100000) return `₹${(n / 100000).toFixed(2)}L`;
    if (n >= 1000) return `₹${(n / 1000).toFixed(0)}K`;

    return `₹${n}`;
}

export default function PropertyCard({ property }) {
    const { has, toggle } = useWishlist();
    const fav = has(property._id);

    return (
        <article className="pcard fade-up">
            <div className="pcard-img-wrap">
                <img
                    src={property.image || 'https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=900'}
                    alt={property.title}
                    loading="lazy"
                />
                <button
                    className={`pcard-fav ${fav ? 'is-fav' : ''}`}
                    onClick={(e) => { e.preventDefault(); toggle(property._id); }}
                    aria-label="Save to wishlist"
                >
                    {fav ? '♥' : '♡'}
                </button>
                <span className="pcard-tag">{property.listingType === 'rent' ? 'For Rent' : 'For Sale'}</span>
            </div>
            <div className="pcard-body">
                <div className="pcard-row">
                    <h3 className="pcard-title">{property.title}</h3>
                    <span className="pcard-price">{formatPrice(property.price)}</span>
                </div>
                <p className="pcard-loc">📍 {property.location}</p>
                <div className="pcard-meta">
                    <span>🛏 {property.bedrooms || 0} bd</span>
                    <span>🛁 {property.bathrooms || 0} ba</span>
                    <span>📐 {property.area || 0} sqft</span>
                </div>
                <Link to={`/properties/${property._id}`} className="btn btn-outline btn-block">
                    View Details
                </Link>
            </div>
        </article>
    );
}