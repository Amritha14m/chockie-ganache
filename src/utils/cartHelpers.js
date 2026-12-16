import { products } from '../data/products';

const CART_STORAGE_KEY = 'chockie_ganache_cart_v2';

export function resolveProductSizeOption(product, requestedSize) {
  if (!product) return { size: null, price: null };
  if (Array.isArray(product.sizes) && product.sizes.length > 0) {
    const matched = requestedSize
      ? product.sizes.find((s) => s.size === requestedSize)
      : null;
    const chosen =
      matched ||
      product.sizes.find((s) => s.size === product.defaultSize) ||
      product.sizes[0];
    return { size: chosen.size, price: chosen.price };
  }
  return { size: null, price: product.price };
}

export function loadCartFromStorage() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    // Quietly filter out any saved product that no longer exists and assign default size if missing
    const valid = [];
    for (const item of parsed) {
      if (!item || typeof item.id !== 'string') continue;
      const catalogProduct = products.find((p) => p.id === item.id);
      if (!catalogProduct) continue;

      const { size, price } = resolveProductSizeOption(catalogProduct, item.size);
      if (price === null || price === undefined) continue;

      const qty = Math.max(1, Number(item.qty) || 1);
      valid.push({
        id: catalogProduct.id,
        name: catalogProduct.name,
        size,
        price,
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
