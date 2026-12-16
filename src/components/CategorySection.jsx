import React from 'react';
import { Link } from 'react-router-dom';
import { categories } from '../data/categories';
import { assetUrl } from '../utils/assetUrl';

export default function CategorySection() {
  return (
    <section id="categories" className="py-14 lg:py-16 bg-choc-ivory">
      <div className="w-[94%] max-w-[1440px] mx-auto px-2 sm:px-4">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <p className="text-xs font-semibold tracking-[0.12em] sm:tracking-[0.2em] uppercase text-choc-gold-dark mb-2 break-words">
            Curated Collections
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-choc-dark mb-3">
            Shop by Category
          </h2>
          <p className="text-sm text-choc-muted">
            Explore our four signature collections: celebration cakes, homemade chocolates, fudgy brownies, and rich chocolate fudges.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              to={cat.slug}
              className="group relative aspect-[3/4] rounded-card overflow-hidden flex items-end shadow-md"
            >
              <img
                src={assetUrl(cat.image)}
                alt={cat.name}
                loading="lazy"
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(53,26,22,0.06) 35%, rgba(32,13,10,0.88) 100%)'
                }}
              />
              <div className="relative z-10 p-6 text-choc-cream min-w-0 w-full">
                <h3 className="font-display text-2xl font-semibold text-choc-cream mb-1 break-words">
                  {cat.name}
                </h3>
                <p className="text-xs text-choc-cream/80 mb-3 leading-relaxed">
                  {cat.description}
                </p>
                <span className="text-xs font-semibold tracking-widest uppercase text-choc-gold-light">
                  Explore Collection &rarr;
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
