import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ShoppingBag, Plus, Minus, MessageSquare } from 'lucide-react';
import { products } from '../data/products';
import { useCart } from '../context/CartContext';
import { buildGeneralWhatsAppUrl } from '../services/whatsappService';
import ProductGrid from '../components/ProductGrid';
import { assetUrl } from '../utils/assetUrl';

export default function ProductDetails() {
  const { id } = useParams();
  const product = products.find((p) => p.id === id) || products[0];
  const { addToCart } = useCart();

  const gallery = product.gallery && product.gallery.length ? product.gallery : [product.image];
  const [activeImg, setActiveImg] = useState(gallery[0]);
  const [variant, setVariant] = useState((product.variants && product.variants[0]) || product.unit);
  const [qty, setQty] = useState(1);

  useEffect(() => {
    const g = product.gallery && product.gallery.length ? product.gallery : [product.image];
    setActiveImg(g[0]);
    setVariant((product.variants && product.variants[0]) || product.unit);
    setQty(1);
    window.scrollTo(0, 0);
  }, [product]);

  const related = products
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 3);

  const directWaUrl = buildGeneralWhatsAppUrl(
    `Hello Chockie Ganache! I would like to enquire about ${qty} x ${product.name} (${variant}).`
  );

  return (
    <>
      <section className="py-12 bg-choc-cream">
        <div className="w-[94%] max-w-[1440px] mx-auto px-2 sm:px-4">
          <div className="text-xs text-choc-muted mb-6">
            <Link to="/" className="hover:underline">Home</Link> &rsaquo;{' '}
            <Link
              to={product.category === 'cakes' ? '/cakes' : product.category === 'chocolates' ? '/chocolates' : '/brownies'}
              className="hover:underline"
            >
              {product.category === 'cakes' ? 'Cakes' : product.category === 'chocolates' ? 'Chocolates' : 'Brownies & Fudges'}
            </Link>{' '}
            &rsaquo; <span className="text-choc-dark font-medium">{product.name}</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">
            {/* Gallery */}
            <div>
              <div className="rounded-md overflow-hidden border border-choc-rich/15 bg-white aspect-[4/3]">
                <img src={assetUrl(activeImg)} alt={product.imageAlt || product.name} className="w-full h-full object-cover" />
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
                      <img src={assetUrl(src)} alt={`${product.imageAlt || product.name} ${i + 1}`} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Details */}
            <div>
              <span className="inline-block text-xs font-semibold tracking-[0.2em] uppercase text-choc-gold-dark mb-2">
                {product.categoryLabel}
              </span>
              <h1 className="font-display text-3xl sm:text-4xl font-semibold text-choc-dark mb-4">
                {product.name}
              </h1>
              <p className="text-sm sm:text-base text-choc-muted leading-relaxed mb-6">
                {product.description}
              </p>

              {product.variants && product.variants.length > 0 && (
                <div className="mb-6">
                  <div className="text-xs font-semibold uppercase tracking-wider text-choc-dark mb-2">
                    Select Pack / Weight
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {product.variants.map((v) => (
                      <button
                        key={v}
                        type="button"
                        onClick={() => setVariant(v)}
                        className={`px-4 py-2 rounded-sm text-xs font-medium border transition-colors ${
                          variant === v
                            ? 'bg-choc-dark text-choc-cream border-choc-dark'
                            : 'bg-white text-choc-dark border-choc-rich/20 hover:border-choc-dark'
                        }`}
                      >
                        {v}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex items-center gap-4 mb-6">
                <span className="text-xs font-semibold uppercase tracking-wider text-choc-dark">
                  Quantity
                </span>
                <div className="inline-flex items-center border border-choc-rich/20 rounded-sm bg-white">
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

              <div className="flex flex-wrap gap-3 mb-8">
                <button
                  type="button"
                  onClick={() => addToCart(product, variant, qty)}
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-sm bg-choc-gold text-choc-dark text-xs font-semibold uppercase tracking-wider hover:bg-choc-gold-light transition-colors shadow-md"
                >
                  <ShoppingBag className="w-4 h-4" />
                  Add to Cart
                </button>
                <a
                  href={directWaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-sm bg-choc-dark text-choc-cream text-xs font-semibold uppercase tracking-wider hover:bg-choc-cocoa transition-colors"
                >
                  <MessageSquare className="w-4 h-4" />
                  Enquire on WhatsApp
                </a>
              </div>

              <div className="border-t border-choc-rich/15 pt-5 space-y-2 text-xs text-choc-muted">
                <p><strong className="text-choc-dark">Freshly Crafted:</strong> Made in small batches in Bangalore with prior care.</p>
                <p><strong className="text-choc-dark">Delivery:</strong> Scheduled for tomorrow onwards in Bangalore &amp; pan-India standard shipping (3–5 business days).</p>
                <p><strong className="text-choc-dark">Pricing &amp; Customisation:</strong> Confirmed directly via WhatsApp based on your selected pack or weight.</p>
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
