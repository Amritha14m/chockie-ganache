const CART_STORAGE_KEY = 'chockie_ganache_cart_v2';

export function loadCartFromStorage() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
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
