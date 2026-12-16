import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Plus, Minus, Check, MessageSquare } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { buildGeneralWhatsAppUrl } from '../services/whatsappService';
import { assetUrl } from '../utils/assetUrl';
import { formatCurrency } from '../utils/formatPrice';
import ProductImagePlaceholder from './ProductImagePlaceholder';

export default function ProductCard({ product, dark = false }) {
  const { addToCart } = useCart();
  const hasSizes = Array.isArray(product.sizes) && product.sizes.length > 0;
  const defaultSize = hasSizes
    ? product.defaultSize || product.sizes[0].size
    : null;

  const [selectedSize, setSelectedSize] = useState(defaultSize);
  const [qty, setQty] = useState(1);
  const [justAdded, setJustAdded] = useState(false);

  const smallestPrice = hasSizes && !product.priceOnRequest
    ? Math.min(...product.sizes.map((s) => Number(s.price)))
    : product.price;

  const handleAdd = () => {
    addToCart(product, qty, selectedSize);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1200);
  };

  const enquireUrl = buildGeneralWhatsAppUrl(
    `Hello Chockie Ganache! I would like to enquire about ${qty} x ${product.name}${
      selectedSize ? ` (${selectedSize})` : ''
    }.`
  );

  return (
    <article
      className={`min-w-0 rounded-card overflow-hidden border flex flex-col transition-all duration-300 hover:-translate-y-1 hover:shadow-lg ${
        dark
          ? 'bg-choc-cocoa border-choc-gold/25 text-choc-cream'
          : 'bg-white border-choc-rich/15 text-choc-dark'
      }`}
    >
      <Link
        to={`/product/${product.id}`}
        className="relative aspect-[4/3] overflow-hidden bg-choc-ivory block group"
      >
        {product.image ? (
          <img
            src={assetUrl(product.image)}
            alt={product.imageAlt || product.name}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
        ) : (
          <ProductImagePlaceholder name={product.name} />
        )}
      </Link>

      <div className="p-5 flex flex-col flex-1">
        <span
          className={`text-xs font-semibold tracking-widest uppercase mb-1 ${
            dark ? 'text-choc-gold-light' : 'text-choc-gold-dark'
          }`}
        >
          {product.categoryLabel}
        </span>

        <h3
          className={`font-display text-lg font-semibold mb-1 leading-snug break-words ${
            dark ? 'text-choc-cream' : 'text-choc-dark'
          }`}
        >
          <Link to={`/product/${product.id}`} className="hover:underline">
            {product.name}
          </Link>
        </h3>

        <div
          className={`font-display text-lg font-bold mb-2 ${
            dark ? 'text-choc-gold-light' : 'text-choc-dark'
          }`}
        >
          {product.priceOnRequest ? (
            <span className="text-sm font-semibold text-choc-gold-dark">
              Price on request via WhatsApp
            </span>
          ) : hasSizes ? (
            `From ${formatCurrency(smallestPrice)}`
          ) : (
            formatCurrency(product.price)
          )}
        </div>

        <p
          className={`text-xs leading-relaxed mb-3 flex-1 ${
            dark ? 'text-choc-cream/80' : 'text-choc-muted'
          }`}
        >
          {product.shortDesc}
        </p>

        {hasSizes && (
          <div className="mb-3.5" role="group" aria-label={`Select size for ${product.name}`}>
            <div className="flex flex-wrap gap-1.5">
              {product.sizes.map((opt) => {
                const active = selectedSize === opt.size;
                return (
                  <button
                    key={opt.size}
                    type="button"
                    onClick={() => setSelectedSize(opt.size)}
                    aria-pressed={active}
                    className={`px-3 py-1 min-h-[34px] rounded-pill text-xs font-semibold border transition-colors ${
                      active
                        ? 'bg-choc-dark text-choc-gold-light border-choc-dark'
                        : dark
                          ? 'bg-choc-dark/40 text-choc-cream border-choc-cream/25 hover:border-choc-gold'
                          : 'bg-choc-cream/60 text-choc-dark border-choc-rich/20 hover:border-choc-dark'
                    }`}
                  >
                    {opt.size}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <p
          className={`text-[12px] leading-snug mb-2.5 mt-auto ${
            dark ? 'text-choc-cream/85' : 'text-choc-muted'
          }`}
        >
          Pre-order only
        </p>

        <div
          className={`pt-3.5 border-t flex flex-wrap items-center justify-between gap-2 ${
            dark ? 'border-choc-cream/15' : 'border-choc-rich/10'
          }`}
        >
          <div
            className={`inline-flex items-center border rounded-control ${
              dark ? 'border-choc-cream/25 bg-choc-dark/40' : 'border-choc-rich/20 bg-choc-cream/50'
            }`}
          >
            <button
              type="button"
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              aria-label="Decrease quantity"
              className="p-1.5 hover:opacity-75 transition-opacity"
            >
              <Minus className="w-3 h-3" />
            </button>
            <span className="px-2.5 text-xs font-semibold">{qty}</span>
            <button
              type="button"
              onClick={() => setQty((q) => Math.min(50, q + 1))}
              aria-label="Increase quantity"
              className="p-1.5 hover:opacity-75 transition-opacity"
            >
              <Plus className="w-3 h-3" />
            </button>
          </div>

          <div className="flex items-center gap-2">
            {product.priceOnRequest ? (
              <a
                href={enquireUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-control bg-choc-gold text-choc-dark hover:bg-choc-gold-light text-sm font-semibold uppercase tracking-wide transition-all duration-200"
              >
                <MessageSquare className="w-4 h-4" />
                Enquire on WhatsApp
              </a>
            ) : (
              <button
                type="button"
                onClick={handleAdd}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-control text-base font-semibold uppercase tracking-wide transition-all duration-200 ${
                  justAdded
                    ? 'bg-emerald-600 text-white'
                    : 'bg-choc-gold text-choc-dark hover:bg-choc-gold-light'
                }`}
              >
                {justAdded ? <Check className="w-4 h-4" /> : <ShoppingBag className="w-4 h-4" />}
                {justAdded ? 'Added' : 'Add to Cart'}
              </button>
            )}

            <Link
              to={`/product/${product.id}`}
              className={`inline-flex items-center px-3 py-2 min-h-[44px] rounded-control border text-base font-semibold uppercase tracking-wide transition-colors ${
                dark
                  ? 'border-choc-cream/40 text-choc-cream hover:bg-choc-cream hover:text-choc-dark'
                  : 'border-choc-dark/40 text-choc-dark hover:bg-choc-dark hover:text-choc-cream'
              }`}
            >
              View
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
