import React from 'react';

const ITEMS = [
  'Homemade',
  'Fresh',
  'Chocolates',
  'Brownies',
  'Cakes',
  'Fudges',
  'Crafted in Bangalore'
];

export default function MarqueeStrip() {
  const repeated = [...ITEMS, ...ITEMS];

  return (
    <div
      className="bg-choc-dark text-choc-gold-light border-y border-choc-gold/30 py-3 overflow-hidden"
      aria-label="Homemade Fresh Chocolates Brownies Cakes"
    >
      <div className="marquee-track">
        {repeated.map((word, idx) => (
          <span
            key={idx}
            className="inline-flex items-center gap-6 px-4 text-sm sm:text-base font-display font-semibold tracking-[0.18em] uppercase whitespace-nowrap"
          >
            <span>{word}</span>
            <span className="text-choc-gold" aria-hidden="true">&middot;</span>
          </span>
        ))}
      </div>
    </div>
  );
}
