const STORE_KEY = 'pego-static-store-v1';

export function readStore() {
  try {
    const value = JSON.parse(localStorage.getItem(STORE_KEY) || '{}');
    return {
      cart: value.cart && typeof value.cart === 'object' ? value.cart : {},
      favorites: Array.isArray(value.favorites) ? value.favorites : []
    };
  } catch {
    return { cart: {}, favorites: [] };
  }
}

export function writeStore(state) {
  localStorage.setItem(STORE_KEY, JSON.stringify(state));
}

export function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, ch => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[ch]));
}

export const formatNumber = new Intl.NumberFormat('fa-IR');
