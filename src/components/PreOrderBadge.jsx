import React from 'react';

export default function PreOrderBadge({ className = '' }) {
  return (
    <span
      className={`inline-block shrink-0 bg-choc-dark text-choc-cream border border-choc-gold/30 text-[11px] sm:text-[12px] leading-none font-semibold uppercase tracking-wider px-[10px] py-[4px] rounded-pill ${className}`}
    >
      Pre-order
    </span>
  );
}
