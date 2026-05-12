// Tiny fetch wrapper for the EstateHub API
const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

function getToken() {
    return localStorage.getItem('eh_token');
}

async function request(path, { method = 'GET', body, auth = false } = {}) {
    const headers = { 'Content-Type': 'application/json' };
    if (auth) {
        const token = getToken();
        if (token) headers.Authorization = `Bearer ${token}`;
    }
    const res = await fetch(`${BASE}${path}`, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || `Request failed (${res.status})`);
    return data;
}

async function uploadImage(file) {
    const token = getToken();
    const fd = new FormData();
    fd.append('image', file);
    const res = await fetch(`${BASE}/upload`, {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: fd,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || `Upload failed (${res.status})`);
    return data; // { url, publicId }
}

async function uploadImages(files) {
    const token = getToken();
    const fd = new FormData();
    Array.from(files).forEach((f) => fd.append('images', f));
    const res = await fetch(`${BASE}/upload/multiple`, {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: fd,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || `Upload failed (${res.status})`);
    return data; // { images: [{ url, publicId }, ...] }
}

export const api = {
    // Auth
    register: (payload) => request('/auth/register', { method: 'POST', body: payload }),
    login: (payload) => request('/auth/login', { method: 'POST', body: payload }),
    me: () => request('/auth/me', { auth: true }),

    // Properties
    listProperties: (params = {}) => {
        const qs = new URLSearchParams(
            Object.entries(params).filter(([, v]) => v !== '' && v != null)
        ).toString();
        return request(`/properties${qs ? `?${qs}` : ''}`);
    },
    getProperty: (id) => request(`/properties/${id}`, { auth: true }),
    createProperty: (payload) => request('/properties', { method: 'POST', body: payload, auth: true }),
    deleteProperty: (id) => request(`/properties/${id}`, { method: 'DELETE', auth: true }),
    myProperties: () => request('/properties/mine/list', { auth: true }),

    // Uploads
    uploadImage,
    uploadImages,
};