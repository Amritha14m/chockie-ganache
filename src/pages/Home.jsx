import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Hero from '../components/Hero';
import CategorySection from '../components/CategorySection';
import ProductGrid from '../components/ProductGrid';
import Newsletter from '../components/Newsletter';
import MarqueeStrip from '../components/MarqueeStrip';
import ChocolateWaveDivider from '../components/ChocolateWaveDivider';
import { products } from '../data/products';
import { siteConfig } from '../config/siteConfig';
import { assetUrl } from '../utils/assetUrl';

function RevealSection({ children, className = '' }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return undefined;
    }
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          obs.unobserve(el);
        }
      },
      { threshold: 0.08 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div ref={ref} className={`reveal-section ${visible ? 'is-visible' : ''} ${className}`}>
      {children}
    </div>
  );
}

export default function Home() {
  const cakeItems = products.filter(
    (p) => p.category === 'cakes' && p.categoryLabel === 'Birthday & Anniversary Cakes'
  );
  const featuredChocs = products.filter((p) => p.category === 'chocolates').slice(0, 4);

  return (
    <>
      <Hero />

      <MarqueeStrip />

      {/* Brand Introduction */}
      <section className="py-14 lg:py-16 bg-choc-cream">
        <RevealSection className="w-[94%] max-w-[1440px] mx-auto px-2 sm:px-4 grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14 items-center">
          <div className="rounded-card overflow-hidden shadow-lg aspect-[4/3]">
            <img
              src={assetUrl('/images/chocolates-fudge.jpg')}
              alt="Homemade Chockie Ganache chocolates served in a cup"
              loading="lazy"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="min-w-0">
            <p className="text-xs font-semibold tracking-[0.12em] sm:tracking-[0.2em] uppercase text-choc-gold-dark mb-2 break-words">
              Our Story &middot; Est. {siteConfig.establishedYear}
            </p>
            <h2 className="font-display text-2xl sm:text-4xl font-semibold text-choc-dark mb-4 break-words">
              Silky Smooth Perfection, Crafted with Prior Care
            </h2>
            <p className="text-sm sm:text-base text-choc-muted mb-4 leading-relaxed">
              Chockie Ganache began its journey in {siteConfig.establishedYear} in Bangalore with a heartfelt commitment: to create high-quality, delicious chocolate that brings joy to people’s lives.
            </p>
            <p className="text-sm sm:text-base text-choc-muted mb-7 leading-relaxed">
              From timeless plain milk, dark, and white chocolates to celebratory ganache cakes, roasted nut brownies, and slow-crafted fudges, every creation is homemade with ethically sourced ingredients and sustainable practices.
            </p>
            <Link
              to="/about"
              className="inline-block px-7 py-3 rounded-control bg-choc-dark text-choc-cream text-[18px] font-semibold uppercase tracking-wider hover:bg-choc-cocoa transition-colors"
            >
              Discover Our Story
            </Link>
          </div>
        </RevealSection>
      </section>

      <CategorySection />

      {/* Signature Cake Collection */}
      <section className="py-14 lg:py-16 bg-white">
        <RevealSection className="w-[94%] max-w-[1440px] mx-auto px-2 sm:px-4">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div className="min-w-0">
              <p className="text-xs font-semibold tracking-[0.12em] sm:tracking-[0.2em] uppercase text-choc-gold-dark mb-2 break-words">
                Patisserie &amp; Celebrations
              </p>
              <h2 className="font-display text-2xl sm:text-4xl font-semibold text-choc-dark mb-2 break-words">
                Signature Cake Collection
              </h2>
              <p className="text-sm text-choc-muted max-w-xl">
                Handcrafted celebration cakes across rich chocolate ganache, classic White Forest, Red Velvet, and bespoke party themes.
              </p>
            </div>
            <Link
              to="/cakes"
              className="px-6 py-2.5 rounded-control border border-choc-dark text-choc-dark text-[18px] font-semibold uppercase tracking-wider hover:bg-choc-dark hover:text-choc-cream transition-colors"
            >
              View All Cakes
            </Link>
          </div>

          <ProductGrid items={cakeItems} columns={3} />
        </RevealSection>
      </section>

      <ChocolateWaveDivider />

      {/* Artisanal Chocolate Collection */}
      <section className="py-14 lg:py-16 bg-choc-dark text-choc-cream">
        <RevealSection className="w-[94%] max-w-[1440px] mx-auto px-2 sm:px-4">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div className="min-w-0">
              <p className="text-xs font-semibold tracking-[0.12em] sm:tracking-[0.2em] uppercase text-choc-gold-light mb-2 break-words">
                A Chocolate Lover’s Paradise
              </p>
              <h2 className="font-display text-2xl sm:text-4xl font-semibold text-choc-cream mb-2 break-words">
                Artisanal Chocolate Collection
              </h2>
              <p className="text-sm text-choc-cream/80 max-w-xl">
                Explore timeless classics, bold dark treats, fruity infusions, and creamy milk creations.
              </p>
            </div>
            <Link
              to="/chocolates"
              className="px-6 py-2.5 rounded-control bg-choc-gold text-choc-dark text-[18px] font-semibold uppercase tracking-wider hover:bg-choc-gold-light transition-colors"
            >
              Explore All Chocolates
            </Link>
          </div>

          <ProductGrid items={featuredChocs} dark columns={4} />
        </RevealSection>
      </section>

      <ChocolateWaveDivider darkTop />

      {/* Brownies & Fudges Feature */}
      <section className="py-14 lg:py-16 bg-choc-cream">
        <RevealSection className="w-[94%] max-w-[1440px] mx-auto px-2 sm:px-4 grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14 items-stretch">
          <div className="relative w-full h-[320px] lg:h-auto rounded-card overflow-hidden shadow-md">
            <img
              src={assetUrl('/images/brownie-almond.jpg')}
              alt="Stacked almond-topped Chockie Ganache chocolate brownies"
              loading="lazy"
              className="w-full h-full lg:absolute lg:inset-0 object-cover"
            />
          </div>

          <div className="flex flex-col justify-center min-w-0">
            <p className="text-xs font-semibold tracking-[0.12em] sm:tracking-[0.2em] uppercase text-choc-gold-dark mb-2 break-words">
              Baked &amp; Slow-Crafted
            </p>
            <h2 className="font-display text-2xl sm:text-4xl font-semibold text-choc-dark mb-4 break-words">
              Fudgy Brownies &amp; Homemade Chocolate Fudges
            </h2>
            <p className="text-sm sm:text-base text-choc-muted mb-4 leading-relaxed">
              From freshly baked chocolate brownies topped with roasted cashews and almonds to our signature Almond, Walnut, Double, and Classic Chocolate Fudges, every batch is crafted for deep cocoa satisfaction.
            </p>
            <p className="text-sm sm:text-base text-choc-muted mb-7 leading-relaxed">
              Available as single treats, family boxes, and hygienically sealed Chockie Ganache packs for corporate and festive gifting.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/brownies"
                className="px-6 py-3 rounded-control bg-choc-dark text-choc-cream text-[18px] font-semibold uppercase tracking-wider hover:bg-choc-cocoa transition-colors"
              >
                Explore Brownies
              </Link>
              <Link
                to="/chocolates"
                className="px-6 py-3 rounded-control border border-choc-dark text-choc-dark text-[18px] font-semibold uppercase tracking-wider hover:bg-choc-dark hover:text-choc-cream transition-colors"
              >
                Explore Fudges
              </Link>
            </div>
          </div>
        </RevealSection>
      </section>

      {/* Special Occasions & Gifting */}
      <section className="py-14 lg:py-16 bg-white">
        <RevealSection className="w-[94%] max-w-[1440px] mx-auto px-2 sm:px-4">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div className="min-w-0">
              <p className="text-xs font-semibold tracking-[0.12em] sm:tracking-[0.2em] uppercase text-choc-gold-dark mb-2 break-words">
                Celebrate Every Milestone
              </p>
              <h2 className="font-display text-2xl sm:text-4xl font-semibold text-choc-dark mb-2 break-words">
                Special Occasions &amp; Gifting
              </h2>
              <p className="text-sm text-choc-muted">
                Make birthdays, anniversaries, weddings, festivals, and corporate events unforgettable.
              </p>
            </div>
            <Link
              to="/contact"
              className="px-4 sm:px-6 py-2.5 rounded-control border border-choc-dark text-choc-dark text-[16px] sm:text-[18px] font-semibold uppercase tracking-wider hover:bg-choc-dark hover:text-choc-cream transition-colors text-center break-words max-w-full"
            >
              Enquire for Bulk &amp; Custom Orders
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { img: '/images/cake-red-velvet-box.jpg', title: 'Birthdays & Anniversaries', desc: 'Custom ganache, truffle, White Forest, Red Velvet, and themed doll cakes made to order.' },
              { img: '/images/choc-white-molded-tray.jpg', title: 'Weddings & Festivals', desc: 'Elegant floral and heart-molded chocolates curated for festive hampers and wedding favours.' },
              { img: '/images/brownie-assorted-packs.jpg', title: 'Corporate Gifting', desc: 'Individually sealed brownie and chocolate packs with custom box options upon request.' }
            ].map((o) => (
              <div key={o.title} className="group relative aspect-[4/3] rounded-card overflow-hidden flex items-end">
                <img
                  src={assetUrl(o.img)}
                  alt={o.title}
                  loading="lazy"
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background: 'linear-gradient(180deg, rgba(53,26,22,0.08) 30%, rgba(32,13,10,0.88) 100%)'
                  }}
                />
                <div className="relative z-10 p-6 text-choc-cream">
                  <h3 className="font-display text-xl font-semibold text-choc-cream mb-1">{o.title}</h3>
                  <p className="text-xs text-choc-cream/85">{o.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </RevealSection>
      </section>

      {/* Brand Storytelling Banner */}
      <section
        className="relative py-20 bg-cover bg-center text-center text-choc-cream"
        style={{ backgroundImage: `url('${assetUrl('/images/hero-truffles-banner.jpg')}')` }}
      >
        <div className="absolute inset-0 bg-choc-dark/75" />
        <div className="relative z-10 w-[94%] max-w-3xl mx-auto px-2 sm:px-4">
          <p className="text-xs font-semibold tracking-[0.12em] sm:tracking-[0.2em] uppercase text-choc-gold-light mb-2 break-words">
            Our Vision
          </p>
          <h2 className="font-display text-2xl sm:text-5xl font-semibold text-choc-cream mb-4 break-words">
            Indulgence That Is Both Pleasurable &amp; Meaningful
          </h2>
          <p className="text-sm sm:text-base text-choc-cream/85 mb-8 leading-relaxed">
            “We aim to inspire chocolate lovers by making indulgence an experience crafted with ethical sourcing, homemade care, and timeless flavour.”
          </p>
          <Link
            to="/chocolates"
            className="inline-block px-7 py-3.5 rounded-control bg-choc-gold text-choc-dark text-[18px] font-semibold uppercase tracking-wider hover:bg-choc-gold-light transition-colors"
          >
            Explore the Full Catalogue
          </Link>
        </div>
      </section>

      <Newsletter />
    </>
  );
}
