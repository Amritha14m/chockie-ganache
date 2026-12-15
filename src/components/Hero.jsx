import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { siteConfig } from '../config/siteConfig';
import { assetUrl } from '../utils/assetUrl';

// Switch USE_VIDEO to true to restore the video hero banner, or USE_CAROUSEL to false for the single static image banner
const USE_VIDEO = false;
const USE_CAROUSEL = true;
const AUTO_ADVANCE_MS = 6000;

const SLIDES = [
  {
    id: 'cakes',
    image: '/images/slide-cakes.jpg',
    mobileImage: '/images/slide-cakes-mobile.jpg',
    alt: 'Homemade celebration cakes including red velvet, truffle, black forest, and pineapple from Chockie Ganache',
    headline: 'Cakes for every celebration',
    line: 'Red velvet, truffle, black forest, pineapple and more.',
    ctaLabel: 'Explore Cakes',
    ctaTo: '/cakes',
    waText: 'Hi Chockie Ganache, I would like to order cakes.',
    waAriaLabel: 'Order cakes on WhatsApp (opens in a new tab)'
  },
  {
    id: 'brownies',
    image: '/images/slide-brownies.jpg',
    mobileImage: '/images/slide-brownies-mobile.jpg',
    alt: 'Fudgy homemade brownies topped with walnuts and cashews from Chockie Ganache',
    headline: 'Fudgy, rich, homemade brownies',
    line: 'Walnut, cashew, double chocolate and more.',
    ctaLabel: 'Explore Brownies',
    ctaTo: '/brownies',
    waText: 'Hi Chockie Ganache, I would like to order brownies.',
    waAriaLabel: 'Order brownies on WhatsApp (opens in a new tab)'
  },
  {
    id: 'chocolates',
    image: '/images/slide-chocolates.jpg',
    mobileImage: '/images/slide-chocolates-mobile.jpg',
    alt: 'Homemade dark, milk, white, almond crunch, and fruit & nut chocolates from Chockie Ganache',
    headline: 'Homemade chocolates, made to melt',
    line: 'Dark, milk, white, almond crunch and fruit & nut.',
    ctaLabel: 'Explore Chocolates',
    ctaTo: '/chocolates',
    waText: 'Hi Chockie Ganache, I would like to order chocolates.',
    waAriaLabel: 'Order chocolates on WhatsApp (opens in a new tab)'
  }
];

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return false;
    }
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return undefined;
    }
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e) => setReduced(e.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  return reduced;
}

export default function Hero() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isUserPaused, setIsUserPaused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocusedWithin, setIsFocusedWithin] = useState(false);
  const touchStartX = useRef(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  const goTo = useCallback((idx) => {
    setActiveIndex(((idx % SLIDES.length) + SLIDES.length) % SLIDES.length);
  }, []);

  const nextSlide = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % SLIDES.length);
  }, []);

  const prevSlide = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + SLIDES.length) % SLIDES.length);
  }, []);

  const autoPlayPaused = isUserPaused || isHovered || isFocusedWithin || prefersReducedMotion;

  useEffect(() => {
    if (USE_VIDEO || !USE_CAROUSEL || autoPlayPaused) return undefined;
    const timer = setTimeout(nextSlide, AUTO_ADVANCE_MS);
    return () => clearTimeout(timer);
  }, [autoPlayPaused, activeIndex, nextSlide]);

  if (USE_VIDEO || !USE_CAROUSEL) {
    return (
      <section className="relative overflow-hidden">
        <div
          className={
            USE_VIDEO
              ? 'relative w-full md:h-[560px] lg:h-[765px] overflow-hidden'
              : 'relative w-full md:max-h-[765px] overflow-hidden'
          }
        >
          {USE_VIDEO ? (
            <video
              className="w-full max-md:h-auto md:h-full md:object-cover md:object-[center_bottom] block m-0 p-0 hero-video-fade"
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              poster={assetUrl('/images/hero-pralines.jpg')}
              aria-label="Chockie Ganache official hero banner video"
            >
              <source src={assetUrl('/videos/chockieganache-hero.mp4')} type="video/mp4" />
            </video>
          ) : (
            <picture className="block w-full">
              <source media="(min-width: 768px)" srcSet={assetUrl('/images/hero-banner-desktop.jpg')} />
              <source media="(max-width: 767px)" srcSet={assetUrl('/images/hero-banner-mobile.jpg')} />
              <img
                src={assetUrl('/images/hero-banner-mobile.jpg')}
                alt="Homemade cakes, brownies and chocolates from Chockie Ganache"
                loading="eager"
                fetchpriority="high"
                className="w-full h-auto md:max-h-[765px] md:object-cover md:object-[center_bottom] block m-0 p-0 hero-video-fade"
              />
            </picture>
          )}
        </div>
      </section>
    );
  }

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches?.[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches?.[0]?.clientX;
    if (typeof endX !== 'number') return;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) >= 40) {
      if (delta < 0) nextSlide();
      else prevSlide();
    }
  };

  const handleFocusCapture = () => {
    setIsFocusedWithin(true);
  };

  const handleBlurCapture = (e) => {
    if (!e.currentTarget.contains(e.relatedTarget)) {
      setIsFocusedWithin(false);
    }
  };

  return (
    <section
      role="region"
      aria-roledescription="carousel"
      aria-label="Chockie Ganache featured collections"
      className="relative overflow-hidden bg-choc-dark"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocusCapture={handleFocusCapture}
      onBlurCapture={handleBlurCapture}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Slides Container */}
      <div className="relative w-full md:max-h-[765px] overflow-hidden">
        {/* Keep natural aspect height via grid stacking so all slides occupy the exact same area */}
        <div className="grid grid-cols-1">
          {SLIDES.map((slide, idx) => {
            const isActive = idx === activeIndex;
            const HeadingTag = idx === 0 ? 'h1' : 'h2';
            const label = `Homemade in Bangalore · Since ${siteConfig.establishedYear}`;

            return (
              <div
                key={slide.id}
                role="group"
                aria-roledescription="slide"
                aria-label={`${idx + 1} of ${SLIDES.length}`}
                aria-hidden={!isActive}
                className={`col-start-1 row-start-1 relative ${
                  prefersReducedMotion ? '' : 'transition-opacity duration-700 ease-out'
                } ${isActive ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'}`}
              >
                <picture className="block w-full">
                  <source media="(max-width: 767px)" srcSet={assetUrl(slide.mobileImage)} />
                  <img
                    src={assetUrl(slide.image)}
                    alt={slide.alt}
                    loading={idx === 0 ? 'eager' : 'lazy'}
                    fetchpriority={idx === 0 ? 'high' : undefined}
                    className="w-full aspect-square object-cover object-center md:aspect-auto md:h-auto md:max-h-[765px] md:object-cover md:object-[center_bottom] block m-0 p-0"
                  />
                </picture>

                {/* Soft dark gradient over the left 40% on tablet/desktop for >= 4.5:1 cream text contrast */}
                <div
                  className="hidden md:block pointer-events-none absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(90deg, rgba(31, 18, 13, 0.90) 0%, rgba(31, 18, 13, 0.72) 34%, rgba(31, 18, 13, 0) 52%)'
                  }}
                  aria-hidden="true"
                />

                {/* Text Block: below image on mobile (<768px), overlaid on left 40% on tablet/desktop (>=768px) */}
                <div className="bg-choc-dark text-choc-cream border-t border-choc-gold/25 md:border-t-0 md:bg-transparent md:absolute md:inset-y-0 md:left-0 md:w-[40%] md:flex md:items-center md:z-10">
                  <div className="w-[94%] md:w-full max-w-[1440px] mx-auto px-3 sm:px-6 md:pl-14 lg:pl-16 md:pr-4 pt-4 pb-16 md:py-0 flex flex-col gap-3.5 md:gap-4">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold tracking-[0.12em] sm:tracking-[0.2em] uppercase text-choc-gold-light mb-1.5 break-words">
                        {label}
                      </p>
                      <HeadingTag className="font-display text-2xl sm:text-3xl lg:text-[2.6rem] font-bold text-choc-cream leading-tight mb-1.5 break-words">
                        {slide.headline}
                      </HeadingTag>
                      <p className="text-[17px] sm:text-base text-choc-cream/90 leading-snug sm:leading-relaxed break-words">
                        {slide.line}
                      </p>
                    </div>

                    <div className="flex flex-col sm:flex-row flex-wrap gap-3">
                      <Link
                        to={slide.ctaTo}
                        tabIndex={isActive ? undefined : -1}
                        className="w-full sm:w-auto inline-flex items-center justify-center min-h-[48px] px-6 py-3 rounded-control bg-choc-gold text-choc-dark text-[17px] sm:text-[18px] font-semibold tracking-wider uppercase hover:bg-choc-gold-light transition-colors duration-300 shadow-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-choc-gold focus-visible:ring-offset-2 focus-visible:ring-offset-choc-dark"
                      >
                        {slide.ctaLabel}
                      </Link>
                      <a
                        href={`https://wa.me/${siteConfig.whatsappNumber}?text=${encodeURIComponent(slide.waText)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={slide.waAriaLabel}
                        tabIndex={isActive ? undefined : -1}
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-control border border-choc-cream/85 bg-choc-dark/55 text-choc-cream text-[17px] sm:text-[18px] font-semibold tracking-wider uppercase hover:bg-[#25D366]/25 hover:border-[#25D366] transition-colors duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-choc-gold focus-visible:ring-offset-2 focus-visible:ring-offset-choc-dark"
                      >
                        <svg viewBox="0 0 32 32" className="w-5 h-5 fill-current text-[#25D366] shrink-0" aria-hidden="true">
                          <path d="M16.04 3C8.86 3 3.04 8.82 3.04 16c0 2.29.6 4.53 1.74 6.5L3 29l6.67-1.75A12.94 12.94 0 0 0 16.04 29c7.18 0 13-5.82 13-13s-5.82-13-13-13zm7.58 18.42c-.32.9-1.85 1.72-2.56 1.83-.66.1-1.5.14-2.42-.15-.56-.18-1.28-.42-2.2-.82-3.87-1.67-6.4-5.58-6.6-5.84-.19-.26-1.58-2.1-1.58-4.01s1-2.85 1.36-3.24c.36-.39.78-.49 1.04-.49.26 0 .52 0 .75.01.24.01.56-.09.88.67.32.78 1.1 2.69 1.2 2.89.1.2.16.43.03.69-.13.26-.19.43-.39.66-.19.23-.41.52-.58.7-.19.19-.4.4-.17.78.23.39 1.01 1.67 2.17 2.71 1.49 1.33 2.75 1.74 3.14 1.94.39.2.62.17.85-.1.23-.26.98-1.14 1.24-1.53.26-.39.52-.32.88-.19.36.13 2.28 1.07 2.67 1.27.39.19.65.29.75.45.1.16.1.94-.22 1.84z" />
                        </svg>
                        <span>Order on WhatsApp</span>
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Previous / Next Arrow Buttons (44px+ tap targets) */}
        <button
          type="button"
          onClick={prevSlide}
          aria-label="Previous slide"
          className="hidden md:inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-full bg-choc-dark/75 text-choc-cream border border-choc-gold/50 hover:bg-choc-dark hover:border-choc-gold transition-colors absolute left-3 top-1/2 -translate-y-1/2 z-20 focus:outline-none focus-visible:ring-2 focus-visible:ring-choc-gold focus-visible:ring-offset-2 focus-visible:ring-offset-choc-dark"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>

        <button
          type="button"
          onClick={nextSlide}
          aria-label="Next slide"
          className="hidden md:inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-full bg-choc-dark/75 text-choc-cream border border-choc-gold/50 hover:bg-choc-dark hover:border-choc-gold transition-colors absolute right-3 top-1/2 -translate-y-1/2 z-20 focus:outline-none focus-visible:ring-2 focus-visible:ring-choc-gold focus-visible:ring-offset-2 focus-visible:ring-offset-choc-dark"
        >
          <ChevronRight className="w-6 h-6" />
        </button>

        {/* Bottom Controls: Mobile Arrows + Dots + Pause/Play */}
        <div className="absolute bottom-2 md:bottom-3 left-1/2 -translate-x-1/2 z-20 flex items-center gap-0.5 sm:gap-1.5 px-1.5 sm:px-3 py-0.5 sm:py-1 rounded-full bg-choc-dark/80 border border-choc-gold/40 backdrop-blur-sm max-w-[calc(100%-1rem)]">
          <button
            type="button"
            onClick={prevSlide}
            aria-label="Previous slide"
            className="md:hidden inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-full text-choc-cream hover:text-choc-gold-light focus:outline-none focus-visible:ring-2 focus-visible:ring-choc-gold"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          {SLIDES.map((slide, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={slide.id}
                type="button"
                onClick={() => goTo(idx)}
                aria-label={`Go to slide ${idx + 1}`}
                aria-current={active ? 'true' : undefined}
                className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-choc-gold"
              >
                <span
                  className={`block rounded-full transition-all ${
                    active ? 'w-6 h-2.5 bg-choc-gold' : 'w-2.5 h-2.5 bg-choc-cream/60 hover:bg-choc-cream'
                  }`}
                />
              </button>
            );
          })}

          <button
            type="button"
            onClick={nextSlide}
            aria-label="Next slide"
            className="md:hidden inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-full text-choc-cream hover:text-choc-gold-light focus:outline-none focus-visible:ring-2 focus-visible:ring-choc-gold"
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={() => setIsUserPaused((p) => !p)}
            aria-label={isUserPaused ? 'Play slideshow' : 'Pause slideshow'}
            aria-pressed={isUserPaused}
            className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-full text-choc-gold-light hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-choc-gold"
          >
            {isUserPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </section>
  );
}
