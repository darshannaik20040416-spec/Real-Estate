import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import '../styles/Navbar.css';

export default function Navbar() {
    const [open, setOpen] = useState(false);
    const { user, logout } = useAuth();
    const { theme, toggle } = useTheme();
    const navigate = useNavigate();

    const close = () => setOpen(false);

    return (
        <header className="nav">
            <div className="container nav-inner">
                <Link to="/" className="nav-logo" onClick={close}>
                    <span className="nav-logo-mark">◆</span>
                    <span>Estate<strong>Hub</strong></span>
                </Link>

                <nav className={`nav-links ${open ? 'is-open' : ''}`}>
                    <NavLink to="/" end onClick={close}>Home</NavLink>
                    <NavLink to="/buy" onClick={close}>Buy</NavLink>
                    <NavLink to="/rent" onClick={close}>Rent</NavLink>
                    <NavLink to="/properties" onClick={close}>Explore</NavLink>
                    {user && <NavLink to="/dashboard" onClick={close}>Dashboard</NavLink>}
                </nav>

                <div className="nav-actions">
                    <button className="icon-btn" onClick={toggle} aria-label="Toggle theme">
                        {theme === 'dark' ? '☀︎' : '☾'}
                    </button>
                    {user ? (
                        <>
                            <span className="nav-user">Hi, {user.name.split(' ')[0]}</span>
                            <button className="btn btn-outline" onClick={() => { logout(); navigate('/'); }}>
                                Logout
                            </button>
                        </>
                    ) : (
                        <>
                            <Link to="/login" className="btn btn-ghost">Login</Link>
                            <Link to="/register" className="btn btn-primary">Register</Link>
                        </>
                    )}
                    <button
                        className="hamburger"
                        aria-label="Menu"
                        onClick={() => setOpen((o) => !o)}
                    >
                        <span /><span /><span />
                    </button>
                </div>
            </div>
        </header>
    );
}