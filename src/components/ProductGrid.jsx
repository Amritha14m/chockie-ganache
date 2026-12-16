import React, { useEffect, useRef, useState } from 'react';
import ProductCard from './ProductCard';

export default function ProductGrid({ items, dark = false, columns = 3 }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return undefined;
    }
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          obs.unobserve(el);
        }
      },
      { threshold: 0.05 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [items]);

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
    <div ref={ref} className={`grid ${gridCols} gap-6`}>
      {items.map((product, idx) => (
        <div
          key={product.id}
          className={`h-full reveal-section ${visible ? 'is-visible' : ''}`}
          style={{ transitionDelay: `${Math.min(idx, 7) * 65}ms` }}
        >
          <ProductCard product={product} dark={dark} />
        </div>
      ))}
    </div>
  );
}
