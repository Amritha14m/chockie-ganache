import { products } from '../data/products';

const CART_STORAGE_KEY = 'chockie_ganache_cart_v2';

export function loadCartFromStorage() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    // Quietly filter out any saved product that no longer exists and refresh current catalog data
    const valid = [];
    for (const item of parsed) {
      if (!item || typeof item.id !== 'string') continue;
      const catalogProduct = products.find((p) => p.id === item.id);
      if (!catalogProduct) continue;

      const qty = Math.max(1, Number(item.qty) || 1);
      valid.push({
        id: catalogProduct.id,
        name: catalogProduct.name,
        price: catalogProduct.price,
        image: catalogProduct.image,
        imageAlt: catalogProduct.imageAlt || catalogProduct.name,
        qty
      });
    }
    return valid;
  } catch {
    return [];
  }
}

export function saveCartToStorage(items) {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors
  }
}

export function computeCartSummary(items) {
  let totalCount = 0;
  let pricedSubtotal = 0;
  let hasUnpricedItems = false;

  for (const item of items) {
    const qty = Number(item.qty) || 0;
    totalCount += qty;
    if (item.price !== null && item.price !== undefined) {
      pricedSubtotal += Number(item.price) * qty;
    } else {
      hasUnpricedItems = true;
    }
  }

  return { totalCount, pricedSubtotal, hasUnpricedItems };
}
