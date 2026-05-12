import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../lib/api.js';
import PropertyCard from '../components/PropertyCard.jsx';
import PropertyCardSkeleton from '../components/PropertyCardSkeleton.jsx';
import '../styles/Listings.css';

export default function Listings({ listingType }) {
    const [searchParams, setSearchParams] = useSearchParams();
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Local filter state mirrored from URL
    const [filters, setFilters] = useState({
        location: searchParams.get('location') || '',
        type: searchParams.get('type') || '',
        minPrice: searchParams.get('minPrice') || '',
        maxPrice: searchParams.get('maxPrice') || '',
    });

    const queryParams = useMemo(() => {
        const p = { ...filters };
        if (listingType) p.listingType = listingType;
        return p;
    }, [filters, listingType]);

    useEffect(() => {
        let alive = true;
        setLoading(true);
        api
            .listProperties(queryParams)
            .then((data) => alive && setItems(data))
            .catch((err) => alive && setError(err.message))
            .finally(() => alive && setLoading(false));
        return () => { alive = false; };
    }, [queryParams]);

    function applyFilters(e) {
        e.preventDefault();
        const sp = new URLSearchParams();
        Object.entries(filters).forEach(([k, v]) => v && sp.set(k, v));
        setSearchParams(sp);
    }
    function reset() {
        setFilters({ location: '', type: '', minPrice: '', maxPrice: '' });
        setSearchParams(new URLSearchParams());
    }

    return (
        <section className="container section-tight">
            <header className="listings-head">
                <h1>{listingType === 'rent' ? 'Homes for rent' : listingType === 'buy' ? 'Homes for sale' : 'Explore properties'}</h1>
                <p>{loading ? 'Loading…' : `${items.length} result${items.length === 1 ? '' : 's'}`}</p>
            </header>

            <div className="listings-grid">
                <aside className="filters card">
                    <h3>Filters</h3>
                    <form onSubmit={applyFilters}>
                        <div className="field">
                            <label>Location</label>
                            <input
                                className="input"
                                placeholder="e.g. Austin"
                                value={filters.location}
                                onChange={(e) => setFilters({ ...filters, location: e.target.value })}
                            />
                        </div>
                        <div className="field">
                            <label>Property type</label>
                            <select
                                className="select"
                                value={filters.type}
                                onChange={(e) => setFilters({ ...filters, type: e.target.value })}
                            >
                                <option value="">Any</option>
                                <option value="house">House</option>
                                <option value="apartment">Apartment</option>
                                <option value="villa">Villa</option>
                                <option value="plot">Plot</option>
                                <option value="commercial">Commercial</option>
                            </select>
                        </div>
                        <div className="filter-row">
                            <div className="field">
                                <label>Min price</label>
                                <input
                                    className="input"
                                    type="number"
                                    placeholder="0"
                                    value={filters.minPrice}
                                    onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })}
                                />
                            </div>
                            <div className="field">
                                <label>Max price</label>
                                <input
                                    className="input"
                                    type="number"
                                    placeholder="Any"
                                    value={filters.maxPrice}
                                    onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
                                />
                            </div>
                        </div>
                        <button className="btn btn-primary btn-block" type="submit">Apply filters</button>
                        <button type="button" className="btn btn-ghost btn-block" onClick={reset}>Reset</button>
                    </form>
                </aside>

                <div className="listings-results">
                    {error && <p className="field-error">{error}</p>}

                    {loading ? (
                        <div className="grid-cards">
                            {Array.from({ length: 6 }).map((_, i) => <PropertyCardSkeleton key={i} />)}
                        </div>
                    ) : items.length === 0 ? (
                        <div className="empty">
                            <h3>No properties found</h3>
                            <p>Try adjusting your filters or exploring a different location.</p>
                        </div>
                    ) : (
                        <div className="grid-cards">
                            {items.map((p) => <PropertyCard key={p._id} property={p} />)}
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
}