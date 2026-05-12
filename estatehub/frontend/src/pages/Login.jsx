import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import '../styles/Auth.css';

export default function Login() {
    const { login } = useAuth();
    const navigate = useNavigate();
    const [form, setForm] = useState({ email: '', password: '' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    async function onSubmit(e) {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            await login(form.email, form.password);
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
                <h1>Welcome back</h1>
                <p>Login to continue exploring EstateHub.</p>

                <form onSubmit={onSubmit} noValidate>
                    <div className="field">
                        <label>Email</label>
                        <input
                            className="input"
                            type="email"
                            required
                            value={form.email}
                            onChange={(e) => setForm({ ...form, email: e.target.value })}
                            placeholder="you@example.com"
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
                            placeholder="••••••••"
                        />
                    </div>
                    {error && <p className="field-error">{error}</p>}
                    <button className="btn btn-primary btn-block" type="submit" disabled={loading}>
                        {loading ? 'Signing in…' : 'Sign in'}
                    </button>
                </form>

                <p className="auth-foot">
                    New to EstateHub? <Link to="/register">Create an account</Link>
                </p>
            </div>
        </div>
    );
}