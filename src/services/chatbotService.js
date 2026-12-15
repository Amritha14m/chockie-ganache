import { products } from '../data/products';
import { faqKnowledgeBase } from '../data/faq';
import { buildGeneralWhatsAppUrl } from './whatsappService';
import { formatCurrency } from '../utils/formatPrice';

/**
 * Grounded, deterministic assistant backed by Chockie Ganache's actual
 * product catalogue and verified FAQ knowledge base.
 */
export function getChatbotResponse(rawQuery) {
  const query = (rawQuery || '').toLowerCase().trim();

  if (!query) {
    return {
      text: 'Please type a question about our cakes, jar cakes, chocolates, brownies, ordering, or contact details.',
      links: []
    };
  }

  // 1. Check direct product name matches first
  const stopWords = new Set(['what', 'have', 'show', 'with', 'price', 'cost', 'does', 'your', 'available', 'cakes', 'chocolates', 'brownies']);
  const words = query
    .replace(/[^a-z0-9\s]/g, '')
    .split(/\s+/)
    .filter((w) => w.length > 3 && !stopWords.has(w));

  const matchedProducts = words.length
    ? products.filter((p) => {
        const nameLower = p.name.toLowerCase();
        return nameLower.includes(query) || words.some((w) => nameLower.includes(w));
      })
    : [];

  if (matchedProducts.length > 0 && matchedProducts.length <= 4 && !query.includes('how')) {
    const list = matchedProducts
      .map((p) => `• ${p.name} (${p.categoryLabel}) — ${formatCurrency(p.price)} — ${p.shortDesc}`)
      .join('\n');
    return {
      text: `Here is what I found in our catalogue:\n\n${list}`,
      links: matchedProducts.map((p) => ({
        label: `View ${p.name}`,
        to: `/product/${p.id}`
      }))
    };
  }

  // 2. Score against verified FAQ knowledge base
  let bestEntry = null;
  let bestScore = 0;

  for (const entry of faqKnowledgeBase) {
    let score = 0;
    for (const kw of entry.keywords) {
      if (query.includes(kw)) {
        score += kw.length > 5 ? 2 : 1;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestEntry = entry;
    }
  }

  if (bestEntry && bestScore > 0) {
    return {
      text: bestEntry.answer,
      links: bestEntry.links || []
    };
  }

  // 3. Honest fallback directing to WhatsApp
  return {
    text: 'I want to make sure you get accurate information! I could not find an exact answer for that in our verified catalogue. Please chat directly with our team on WhatsApp for personalised assistance.',
    links: [
      {
        label: 'Ask on WhatsApp',
        href: buildGeneralWhatsAppUrl(`Hello Chockie Ganache! I have a question: ${rawQuery}`)
      }
    ]
  };
}
