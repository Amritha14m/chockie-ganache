import { useState, useEffect } from 'react';
import { resolveProductSizeOption } from '../utils/cartHelpers';

/**
 * Shared size & unit price state for ProductCard and ProductDetails.
 * Reads all size prices from src/data/products.js via resolveProductSizeOption.
 */
export function useProductSizePrice(product) {
  const hasSizes = Boolean(product && Array.isArray(product.sizes) && product.sizes.length > 0);
  const [selectedSize, setSelectedSize] = useState(() => resolveProductSizeOption(product).size);

  useEffect(() => {
    setSelectedSize(resolveProductSizeOption(product).size);
  }, [product?.id]);

  const { size, price } = resolveProductSizeOption(product, selectedSize);

  return {
    hasSizes,
    selectedSize: size,
    setSelectedSize,
    activePrice: price
  };
}
