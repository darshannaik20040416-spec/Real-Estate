import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../lib/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem('eh_token');
        if (!token) {
            setLoading(false);
            return;
        }
        api
            .me()
            .then((d) => setUser(d.user))
            .catch(() => {
                localStorage.removeItem('eh_token');
            })
            .finally(() => setLoading(false));
    }, []);

    async function login(email, password) {
        const { user, token } = await api.login({ email, password });
        localStorage.setItem('eh_token', token);
        setUser(user);
        return user;
    }

    async function register(payload) {
        const { user, token } = await api.register(payload);
        localStorage.setItem('eh_token', token);
        setUser(user);
        return user;
    }

    function logout() {
        localStorage.removeItem('eh_token');
        setUser(null);
    }

    return (
        <AuthContext.Provider value={{ user, loading, login, register, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}