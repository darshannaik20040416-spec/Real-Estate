import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import '../styles/Auth.css';

export default function Register() {
    const { register } = useAuth();
    const navigate = useNavigate();
    const [form, setForm] = useState({ name: '', email: '', password: '', role: 'buyer' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    async function onSubmit(e) {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            await register(form);
            navigate('/dashboard');
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="auth-wrap">
            <div className="auth-card card fade-up">
                <h1>Create an account</h1>
                <p>Join EstateHub to save searches, list properties, and more.</p>

                <form onSubmit={onSubmit} noValidate>
                    <div className="field">
                        <label>Full name</label>
                        <input
                            className="input"
                            required
                            value={form.name}
                            onChange={(e) => setForm({ ...form, name: e.target.value })}
                        />
                    </div>
                    <div className="field">
                        <label>Email</label>
                        <input
                            className="input"
                            type="email"
                            required
                            value={form.email}
                            onChange={(e) => setForm({ ...form, email: e.target.value })}
                        />
                    </div>
                    <div className="field">
                        <label>Password</label>
                        <input
                            className="input"
                            type="password"
                            required
                            minLength={6}
                            value={form.password}
                            onChange={(e) => setForm({ ...form, password: e.target.value })}
                        />
                    </div>
                    <div className="field">
                        <label>I want to</label>
                        <div className="role-pick">
                            {[
                                { val: 'buyer', label: 'Browse & buy/rent' },
                                { val: 'seller', label: 'List properties' },
                            ].map((r) => (
                                <button
                                    type="button"
                                    key={r.val}
                                    className={`role-opt ${form.role === r.val ? 'is-active' : ''}`}
                                    onClick={() => setForm({ ...form, role: r.val })}
                                >
                                    {r.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {error && <p className="field-error">{error}</p>}
                    <button className="btn btn-primary btn-block" type="submit" disabled={loading}>
                        {loading ? 'Creating…' : 'Create account'}
                    </button>
                </form>

                <p className="auth-foot">
                    Already have an account? <Link to="/login">Sign in</Link>
                </p>
            </div>
        </div>
    );
}