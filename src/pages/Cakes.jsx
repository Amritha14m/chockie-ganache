import React from 'react';
import ProductGrid from '../components/ProductGrid';
import { products } from '../data/products';

export default function Cakes() {
  const items = products.filter((p) => p.category === 'cakes');
  return (
    <>
      <section className="bg-choc-dark text-choc-cream py-12 text-center border-b-2 border-choc-gold">
        <div className="w-[94%] max-w-[1440px] mx-auto px-2 sm:px-4">
          <p className="text-xs font-semibold tracking-[0.2em] uppercase text-choc-gold-light mb-2">
            Patisserie &amp; Celebrations
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-semibold text-choc-cream mb-2">
            Signature Cakes
          </h1>
          <p className="text-sm text-choc-cream/80 max-w-2xl mx-auto">
            Handcrafted ganache cakes, White Forest, Red Velvet, and custom celebration creations baked fresh to order.
          </p>
        </div>
      </section>

      <section className="py-12 bg-choc-cream">
        <div className="w-[94%] max-w-[1440px] mx-auto px-2 sm:px-4">
          <ProductGrid items={items} columns={3} />
        </div>
      </section>
    </>
  );
}
