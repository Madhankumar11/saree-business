'use client';
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from './api-client';

const Ctx = createContext(null);
export const useStore = () => useContext(Ctx);

export default function StoreProvider({ settings, children }) {
  const [cart, setCart] = useState(null);
  const [wishlist, setWishlist] = useState(null);
  const [toast, setToast] = useState('');
  const [error, setError] = useState('');

  const notify = useCallback((message) => setToast(message), []);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(''), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  const refresh = useCallback(async () => {
    try {
      setCart(await api('/api/cart')); // first, so the visitor cookie exists before the next call
      setWishlist(await api('/api/wishlist'));
      setError('');
    } catch (e) { setError(e.message); }
  }, []);
  useEffect(() => { refresh(); }, [refresh]);

  const updateCart = async (productId, change, message) => {
    try {
      setCart(await api('/api/cart', { method: 'PUT', data: { productId, ...change } }));
      if (message) notify(message);
    } catch (e) { notify(e.message); }
  };
  const toggleWishlist = async (productId) => {
    try {
      const next = await api('/api/wishlist', { method: 'POST', data: { productId } });
      setWishlist(next);
      notify(next.products.some((p) => p._id === productId) ? 'Added to your wishlist' : 'Removed from your wishlist');
    } catch (e) { notify(e.message); }
  };
  const wished = (id) => Boolean(wishlist?.products.some((p) => p._id === id));

  return (
    <Ctx.Provider value={{ settings, cart, wishlist, error, refresh, updateCart, toggleWishlist, wished, notify }}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-4 bottom-4 z-[70] flex justify-center">
        {toast && <p className="rise rounded-sm bg-plum px-5 py-3 text-sm text-ivory shadow-xl">{toast}</p>}
      </div>
    </Ctx.Provider>
  );
}
