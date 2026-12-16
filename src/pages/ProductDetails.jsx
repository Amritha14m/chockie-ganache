import React, { useState, useEffect } from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import { ShoppingBag, Plus, Minus, MessageSquare } from 'lucide-react';
import { products } from '../data/products';
import { useCart } from '../context/CartContext';
import { buildGeneralWhatsAppUrl } from '../services/whatsappService';
import ProductGrid from '../components/ProductGrid';
import ProductImagePlaceholder from '../components/ProductImagePlaceholder';
import PreOrderBadge from '../components/PreOrderBadge';
import { assetUrl } from '../utils/assetUrl';
import { formatCurrency } from '../utils/formatPrice';

function getRemovedProductRedirect(id) {
  if (!id) return '/';
  if (id.startsWith('cake-') || id.startsWith('jar-')) return '/cakes';
  if (id.startsWith('brownie-')) return '/brownies';
  if (id.startsWith('choc-') || id.startsWith('fudge-')) return '/chocolates';
  return '/';
}

export default function ProductDetails() {
  const { id } = useParams();
  const product = products.find((p) => p.id === id);
  const { addToCart } = useCart();

  const gallery = product
    ? product.gallery && product.gallery.length
      ? product.gallery
      : product.image
        ? [product.image]
        : []
    : [];

  const hasSizes = Boolean(product && Array.isArray(product.sizes) && product.sizes.length > 0);
  const initialSize = hasSizes
    ? product.defaultSize || product.sizes[0].size
    : null;

  const [activeImg, setActiveImg] = useState(gallery[0] || null);
  const [selectedSize, setSelectedSize] = useState(initialSize);
  const [qty, setQty] = useState(1);

  useEffect(() => {
    if (!product) return;
    const g =
      product.gallery && product.gallery.length
        ? product.gallery
        : product.image
          ? [product.image]
          : [];
    setActiveImg(g[0] || null);
    setSelectedSize(
      Array.isArray(product.sizes) && product.sizes.length > 0
        ? product.defaultSize || product.sizes[0].size
        : null
    );
    setQty(1);
    if (typeof window.scrollTo === 'function') {
      window.scrollTo(0, 0);
    }
  }, [product]);

  if (!product) {
    return <Navigate to={getRemovedProductRedirect(id)} replace />;
  }

  const activeSizeOption = hasSizes
    ? product.sizes.find((s) => s.size === selectedSize) || product.sizes[0]
    : null;
  const activePrice = activeSizeOption ? activeSizeOption.price : product.price;

  const related = products
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 3);

  const directWaUrl = buildGeneralWhatsAppUrl(
    product.priceOnRequest
      ? `Hello Chockie Ganache! I would like to enquire about ${qty} x ${product.name}${selectedSize ? ` (${selectedSize})` : ''}.`
      : `Hello Chockie Ganache! I would like to enquire about ${qty} x ${product.name}${selectedSize ? ` (${selectedSize})` : ''} (${formatCurrency(activePrice)}).`
  );

  const categoryPath =
    product.category === 'cakes'
      ? '/cakes'
      : product.category === 'chocolates'
        ? '/chocolates'
        : '/brownies';

  const categoryHeading =
    product.category === 'cakes'
      ? 'Cakes'
      : product.category === 'chocolates'
        ? 'Chocolates'
        : 'Brownies';

  return (
    <>
      <section className="py-12 bg-choc-cream">
        <div className="w-[94%] max-w-[1440px] mx-auto px-2 sm:px-4">
          <div className="text-xs text-choc-muted mb-6">
            <Link to="/" className="hover:underline">Home</Link> &rsaquo;{' '}
            <Link to={categoryPath} className="hover:underline">
              {categoryHeading}
            </Link>{' '}
            &rsaquo; <span className="text-choc-dark font-medium">{product.name}</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">
            {/* Gallery */}
            <div>
              <div className="rounded-card overflow-hidden border border-choc-rich/15 bg-white aspect-[4/3]">
                {activeImg ? (
                  <img
                    src={assetUrl(activeImg)}
                    alt={product.imageAlt || product.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <ProductImagePlaceholder name={product.name} />
                )}
              </div>
              {gallery.length > 1 && (
                <div className="flex gap-3 mt-3">
                  {gallery.map((src, i) => (
                    <button
                      key={src}
                      type="button"
                      onClick={() => setActiveImg(src)}
                      className={`w-20 h-20 rounded-sm overflow-hidden border-2 transition-all ${
                        activeImg === src ? 'border-choc-gold opacity-100' : 'border-transparent opacity-70 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={assetUrl(src)}
                        alt={`${product.imageAlt || product.name} ${i + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Details */}
            <div>
              <div className="flex flex-wrap items-center gap-3 mb-2">
                <span className="inline-block text-xs font-semibold tracking-[0.2em] uppercase text-choc-gold-dark">
                  {product.categoryLabel}
                </span>
                <PreOrderBadge />
              </div>
              <h1 className="font-display text-3xl sm:text-4xl font-semibold text-choc-dark mb-2">
                {product.name}
              </h1>
              <div className="font-display text-2xl font-bold text-choc-dark mb-4">
                {product.priceOnRequest
                  ? 'Price on request via WhatsApp'
                  : formatCurrency(activePrice)}
              </div>
              <p className="text-sm sm:text-base text-choc-muted leading-relaxed mb-6">
                {product.description}
              </p>

              {hasSizes && (
                <div className="mb-6">
                  <span className="block text-xs font-semibold uppercase tracking-wider text-choc-dark mb-2">
                    Select Size
                  </span>
                  <div className="flex flex-wrap gap-2" role="group" aria-label="Select size">
                    {product.sizes.map((opt) => {
                      const active = selectedSize === opt.size;
                      return (
                        <button
                          key={opt.size}
                          type="button"
                          onClick={() => setSelectedSize(opt.size)}
                          aria-pressed={active}
                          className={`px-4 py-2 min-h-[44px] rounded-pill text-sm font-semibold border transition-colors ${
                            active
                              ? 'bg-choc-dark text-choc-gold-light border-choc-dark'
                              : 'bg-white text-choc-dark border-choc-rich/20 hover:border-choc-dark'
                          }`}
                        >
                          {opt.size}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="flex items-center gap-4 mb-6">
                <span className="text-xs font-semibold uppercase tracking-wider text-choc-dark">
                  Quantity
                </span>
                <div className="inline-flex items-center border border-choc-rich/20 rounded-control bg-white">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="p-2.5 hover:bg-choc-ivory"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="px-4 text-sm font-semibold">{qty}</span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.min(50, q + 1))}
                    aria-label="Increase quantity"
                    className="p-2.5 hover:bg-choc-ivory"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 mb-2.5">
                {!product.priceOnRequest && (
                  <button
                    type="button"
                    onClick={() => addToCart(product, qty, selectedSize)}
                    className="inline-flex items-center gap-2 px-7 py-3.5 min-h-[44px] rounded-control bg-choc-gold text-choc-dark text-base font-semibold uppercase tracking-wider hover:bg-choc-gold-light transition-colors shadow-md"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    Add to Cart
                  </button>
                )}
                <a
                  href={directWaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex items-center gap-2 px-6 py-3.5 min-h-[44px] rounded-control text-base font-semibold uppercase tracking-wider transition-colors ${
                    product.priceOnRequest
                      ? 'bg-choc-gold text-choc-dark hover:bg-choc-gold-light shadow-md'
                      : 'bg-choc-dark text-choc-cream hover:bg-choc-cocoa'
                  }`}
                >
                  <MessageSquare className="w-4 h-4" />
                  Enquire on WhatsApp
                </a>
              </div>

              <p className="text-[13px] text-choc-muted mb-6">
                Pre-order only. Choose your delivery date at checkout.
              </p>

              <div className="border-t border-choc-rich/15 pt-5 space-y-2 text-xs text-choc-muted">
                <p><strong className="text-choc-dark">Freshly Crafted:</strong> Made in small batches in Bangalore with prior care.</p>
                <p><strong className="text-choc-dark">Delivery:</strong> Pre-order only. Delivery or pickup is scheduled from tomorrow onwards. Details are confirmed on WhatsApp.</p>
                <p><strong className="text-choc-dark">Pricing &amp; Customisation:</strong> Prices are estimates for standard orders. Custom designs and final prices are confirmed on WhatsApp.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="py-12 bg-choc-ivory">
          <div className="w-[94%] max-w-[1440px] mx-auto px-2 sm:px-4">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-choc-dark mb-8">
              Related Creations
            </h2>
            <ProductGrid items={related} columns={3} />
          </div>
        </section>
      )}
    </>
  );
}
