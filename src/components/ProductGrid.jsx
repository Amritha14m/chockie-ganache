import React from 'react';
import ProductCard from './ProductCard';

export default function ProductGrid({ items, dark = false, columns = 3 }) {
  const gridCols =
    columns === 4
      ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
      : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3';

  if (!items || items.length === 0) {
    return (
      <div className="text-center py-12 text-choc-muted text-sm">
        No products found matching your selection.
      </div>
    );
  }

  return (
    <div className={`grid ${gridCols} gap-6`}>
      {items.map((product) => (
        <ProductCard key={product.id} product={product} dark={dark} />
      ))}
    </div>
  );
}
