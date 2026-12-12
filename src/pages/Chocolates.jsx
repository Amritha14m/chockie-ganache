import React, { useCallback } from 'react';
import CategoryCatalog from '../components/CategoryCatalog';
import { products } from '../data/products';

const CHOCOLATE_SUBCATEGORIES = [
  { id: 'Fruit & Berry Chocolates', label: 'Fruit & Berry' },
  { id: 'Milk Chocolate Products', label: 'Milk Chocolate' },
  { id: 'Dark Chocolates', label: 'Dark Chocolate' },
  { id: 'Plain Chocolate Products', label: 'Plain & Assorted' }
];

export default function Chocolates() {
  const items = products.filter((p) => p.category === 'chocolates');
  const getSub = useCallback((p) => p.categoryLabel, []);

  return (
    <>
      <section className="bg-choc-dark text-choc-cream py-12 text-center border-b-2 border-choc-gold">
        <div className="w-[94%] max-w-[1440px] mx-auto px-2 sm:px-4">
          <p className="text-xs font-semibold tracking-[0.14em] sm:tracking-[0.2em] uppercase text-choc-gold-light mb-2">
            Homemade Confectionery
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-semibold text-choc-cream mb-2">
            Artisanal Chocolates
          </h1>
          <p className="text-sm text-choc-cream/80 max-w-2xl mx-auto">
            Classic Plain, Milk Crunch, Fruit &amp; Berry Infusions, and Bold Dark Nut Chocolates crafted with care.
          </p>
        </div>
      </section>

      <section className="py-12 bg-choc-cream">
        <div className="w-[94%] max-w-[1440px] mx-auto px-2 sm:px-4">
          <CategoryCatalog
            items={items}
            subCategories={CHOCOLATE_SUBCATEGORIES}
            getSubCategoryKey={getSub}
            searchPlaceholder="Search chocolates..."
          />
        </div>
      </section>
    </>
  );
}
