import React from 'react';

export default function ProductImagePlaceholder({ name, className = '' }) {
  return (
    <div
      role="img"
      aria-label={`${name} - Photo coming soon`}
      className={`w-full h-full bg-choc-dark text-choc-cream border border-choc-gold/40 flex flex-col items-center justify-center p-4 text-center select-none ${className}`}
    >
      <span className="font-display text-base sm:text-lg font-semibold text-choc-gold-light leading-snug mb-1">
        {name}
      </span>
      <span className="text-xs uppercase tracking-widest text-choc-cream/80">
        Photo coming soon
      </span>
    </div>
  );
}
