import { useEffect, useState } from 'react';

const KEY = 'eh_wishlist';

export function getWishlist() {
    try {
        return JSON.parse(localStorage.getItem(KEY) || '[]');
    } catch {
        return [];
    }
}

export function useWishlist() {
    const [ids, setIds] = useState(getWishlist);

    useEffect(() => {
        localStorage.setItem(KEY, JSON.stringify(ids));
    }, [ids]);

    function toggle(id) {
        setIds((curr) => (curr.includes(id) ? curr.filter((x) => x !== id) : [...curr, id]));
    }
    function has(id) {
        return ids.includes(id);
    }
    return { ids, toggle, has };
}