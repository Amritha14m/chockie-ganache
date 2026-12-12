import React, { useCallback } from 'react';
import CategoryCatalog from '../components/CategoryCatalog';
import { products } from '../data/products';

const BROWNIE_SUBCATEGORIES = [
  { id: 'brownies', label: 'Roasted Nut Brownies' },
  { id: 'fudges', label: 'Chocolate Fudges' }
];

export default function Brownies() {
  const items = products.filter((p) => p.category === 'brownies' || p.category === 'fudges');
  const getSub = useCallback((p) => p.category, []);

  return (
    <>
      <section className="bg-choc-dark text-choc-cream py-12 text-center border-b-2 border-choc-gold">
        <div className="w-[94%] max-w-[1440px] mx-auto px-2 sm:px-4">
          <p className="text-xs font-semibold tracking-[0.14em] sm:tracking-[0.2em] uppercase text-choc-gold-light mb-2">
            Freshly Baked &amp; Slow-Crafted
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-semibold text-choc-cream mb-2">
            Fudgy Brownies &amp; Fudges
          </h1>
          <p className="text-sm text-choc-cream/80 max-w-2xl mx-auto">
            Dense, rich chocolate brownies topped with roasted nuts and homemade chocolate fudges sealed for gifting and celebrations.
          </p>
        </div>
      </section>

      <section className="py-12 bg-choc-cream">
        <div className="w-[94%] max-w-[1440px] mx-auto px-2 sm:px-4">
          <CategoryCatalog
            items={items}
            subCategories={BROWNIE_SUBCATEGORIES}
            getSubCategoryKey={getSub}
            searchPlaceholder="Search brownies & fudges..."
          />
        </div>
      </section>
    </>
  );
}
