import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { businessInfo } from '../content/businessInfo';

function renderRichText(text) {
  const parts = String(text).split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="font-semibold text-choc-dark">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export default function PolicyPage({ policy }) {
  useEffect(() => {
    document.title = `${policy.title} | ${businessInfo.name}`;
    let meta = document.querySelector('meta[name="description"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.setAttribute('name', 'description');
      document.head.appendChild(meta);
    }
    meta.setAttribute('content', policy.metaDescription);
    if (typeof window.scrollTo === 'function') {
      window.scrollTo(0, 0);
    }
  }, [policy.title, policy.metaDescription]);

  return (
    <>
      <section className="bg-choc-dark text-choc-cream py-12 sm:py-14 text-center border-b-2 border-choc-gold">
        <div className="max-w-3xl mx-auto px-4">
          <p className="text-xs font-semibold tracking-[0.2em] uppercase text-choc-gold-light mb-2">
            Policies &amp; Legal
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-semibold text-choc-cream">
            {policy.title}
          </h1>
          <p className="mt-3 text-sm text-choc-cream/85">
            <strong>Effective date:</strong> {policy.effectiveDate}
          </p>
        </div>
      </section>

      <section className="py-12 sm:py-16 bg-choc-cream">
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <article className="bg-white border border-choc-rich/15 rounded-card p-6 sm:p-10 shadow-sm space-y-6 text-base text-choc-muted leading-relaxed">
            <p className="text-sm text-choc-dark border-b border-choc-rich/15 pb-4">
              <strong>Effective date:</strong> {policy.effectiveDate}
            </p>

            {policy.intro &&
              policy.intro.map((para, idx) => (
                <p key={idx}>{renderRichText(para)}</p>
              ))}

            {policy.sections.map((section) => (
              <section key={section.heading} className="space-y-3 pt-2">
                <h2 className="font-display text-xl sm:text-2xl font-semibold text-choc-dark">
                  {section.heading}
                </h2>
                {section.blocks.map((block, bIdx) => {
                  if (block.type === 'bullet') {
                    return (
                      <ul key={bIdx} className="list-disc pl-6 space-y-2">
                        {block.items.map((item, iIdx) => (
                          <li key={iIdx}>{renderRichText(item)}</li>
                        ))}
                      </ul>
                    );
                  }
                  if (block.type === 'ordered') {
                    return (
                      <ol key={bIdx} className="list-decimal pl-6 space-y-2">
                        {block.items.map((item, iIdx) => (
                          <li key={iIdx}>{renderRichText(item)}</li>
                        ))}
                      </ol>
                    );
                  }
                  return <p key={bIdx}>{renderRichText(block.text)}</p>;
                })}
              </section>
            ))}

            <div className="pt-6 border-t border-choc-rich/15 flex flex-wrap gap-4 text-sm">
              <Link
                to="/terms-and-conditions"
                className="text-choc-dark underline hover:text-choc-gold-dark rounded-control focus:outline-none focus-visible:ring-2 focus-visible:ring-choc-gold"
              >
                Terms and Conditions
              </Link>
              <Link
                to="/privacy-policy"
                className="text-choc-dark underline hover:text-choc-gold-dark rounded-control focus:outline-none focus-visible:ring-2 focus-visible:ring-choc-gold"
              >
                Privacy Policy
              </Link>
              <Link
                to="/return-and-refund-policy"
                className="text-choc-dark underline hover:text-choc-gold-dark rounded-control focus:outline-none focus-visible:ring-2 focus-visible:ring-choc-gold"
              >
                Return and Refund Policy
              </Link>
              <Link
                to="/shipping-policy"
                className="text-choc-dark underline hover:text-choc-gold-dark rounded-control focus:outline-none focus-visible:ring-2 focus-visible:ring-choc-gold"
              >
                Shipping Policy
              </Link>
            </div>
          </article>
        </div>
      </section>
    </>
  );
}
