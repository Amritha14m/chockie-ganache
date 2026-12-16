import { products } from '../data/products.js';
import { shopInfo } from '../data/shopInfo.js';
import { chatFaq } from '../data/chatFaq.js';
import { formatCurrency } from '../utils/formatPrice.js';

const STOP_WORDS = new Set([
  'a', 'an', 'and', 'are', 'as', 'at', 'be', 'but', 'by', 'can', 'could', 'do', 'does',
  'for', 'from', 'get', 'give', 'have', 'here', 'how', 'i', 'in', 'is', 'it', 'its',
  'me', 'more', 'my', 'of', 'on', 'or', 'our', 'please', 'shop', 'show', 'some', 'tell',
  'that', 'the', 'their', 'them', 'there', 'these', 'they', 'this', 'those', 'to', 'us',
  'want', 'was', 'we', 'what', 'which', 'who', 'will', 'with', 'would', 'you', 'your'
]);

/**
 * Normalizes user input: lowercase, removes punctuation, collapses extra spaces.
 */
export function normalizeText(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s\u0900-\u097F\u0B80-\u0BFF\u0C80-\u0CFF]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Damerau-Levenshtein-like bounded edit distance for typo tolerance.
 */
function editDistance(a, b) {
  if (a === b) return 0;
  const la = a.length;
  const lb = b.length;
  if (Math.abs(la - lb) > 2) return 99;

  const dp = Array.from({ length: la + 1 }, () => new Array(lb + 1).fill(0));
  for (let i = 0; i <= la; i++) dp[i][0] = i;
  for (let j = 0; j <= lb; j++) dp[0][j] = j;

  for (let i = 1; i <= la; i++) {
    for (let j = 1; j <= lb; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        dp[i][j] = Math.min(dp[i][j], dp[i - 2][j - 2] + 1);
      }
    }
  }
  return dp[la][lb];
}

function tokenMatches(token, target) {
  if (token === target) return true;
  if (STOP_WORDS.has(token) || STOP_WORDS.has(target)) return false;
  if (token.length < 4 || target.length < 4) return false;
  const maxDist = target.length >= 7 ? 2 : 1;
  return editDistance(token, target) <= maxDist;
}

function hasAnyTerm(tokens, normalized, terms) {
  return terms.some((term) => {
    if (term.includes(' ')) {
      if (normalized.includes(term)) return true;
      const parts = term.split(' ').filter((p) => !STOP_WORDS.has(p));
      if (parts.length === 0) return false;
      return parts.every((p) => tokens.some((t) => tokenMatches(t, p)));
    }
    return tokens.some((t) => tokenMatches(t, term));
  });
}

function scoreTermList(tokens, normalized, weightedTerms) {
  let best = 0;
  let hits = 0;

  for (const entry of weightedTerms) {
    const term = typeof entry === 'string' ? entry : entry.term;
    const weight = typeof entry === 'string' ? 5 : entry.weight;

    if (term.includes(' ')) {
      if (normalized.includes(term)) {
        best = Math.max(best, weight);
        hits++;
      } else {
        const parts = term.split(' ');
        const sigParts = parts.filter((p) => !STOP_WORDS.has(p));
        if (
          sigParts.length >= 2 &&
          parts.every((p) =>
            STOP_WORDS.has(p) ? tokens.includes(p) : tokens.some((t) => tokenMatches(t, p))
          )
        ) {
          best = Math.max(best, Math.max(1, weight - 1));
          hits++;
        }
      }
    } else if (tokens.includes(term)) {
      best = Math.max(best, weight);
      hits++;
    } else if (tokens.some((t) => tokenMatches(t, term))) {
      best = Math.max(best, Math.max(1, weight - 1));
      hits++;
    }
  }

  if (best === 0) return 0;
  return best + Math.min(2, Math.max(0, hits - 1));
}

function pickVariation(variations, seed = 0) {
  return variations[Math.abs(seed) % variations.length];
}

function detectRegionalLanguage(rawText, tokens) {
  if (/[\u0900-\u097F\u0B80-\u0BFF\u0C80-\u0CFF]/.test(rawText)) {
    return true;
  }
  const regionalWords = [
    'namaste', 'shukriya', 'dhanyawad', 'kitna', 'kaise', 'kahan', 'karna', 'milega', 'bhej', 'chahiye', 'ka', 'hai', 'ki',
    'vanakkam', 'nandri', 'evlo', 'vilai', 'eppadi', 'enga', 'venum', 'irukku', 'enna',
    'namaskara', 'dhanyavada', 'eshtu', 'hege', 'elli', 'beku', 'ideya', 'yaavaga', 'madodu', 'madbeku'
  ];
  let hits = 0;
  for (const w of regionalWords) {
    if (tokens.includes(w)) hits++;
  }
  return hits >= 2;
}

function detectRequestedSize(rawInput, normalized) {
  const rawLower = String(rawInput || '').toLowerCase();
  if (/1\.5\s*kg|1\s+5\s*kg/.test(rawLower) || /\b1\s+5\s*kg\b/.test(normalized)) return '1.5 kg';
  if (/\b2\s*kg\b/.test(rawLower) || /\b2\s*kg\b/.test(normalized)) return '2 kg';
  if (/\b1\s*kg\b/.test(rawLower) || /\b1\s*kg\b/.test(normalized)) return '1 kg';
  if (/\b100\s*(g|gm|gms|gram|grams)\b/.test(rawLower)) return '100 g';
  if (/\b250\s*(g|gm|gms|gram|grams)\b/.test(rawLower)) return '250 g';
  if (/\b500\s*(g|gm|gms|gram|grams)\b/.test(rawLower)) return '500 g';
  return null;
}

function formatProductLabel(p, requestedSize = null) {
  if (p.priceOnRequest || p.price === null || p.price === undefined) {
    return `${p.name} (price on request via WhatsApp)`;
  }
  if (requestedSize && Array.isArray(p.sizes)) {
    const opt = p.sizes.find((s) => s.size === requestedSize);
    if (opt) return `${p.name} (${opt.size}: ${formatCurrency(opt.price)})`;
  }
  if (Array.isArray(p.sizes) && p.sizes.length > 0) {
    return `${p.name} (from ${formatCurrency(p.price)})`;
  }
  return `${p.name} (${formatCurrency(p.price)})`;
}

function findMatchingProducts(tokens, normalized) {
  const genericProductWords = new Set([
    ...STOP_WORDS,
    'price', 'prices', 'cost', 'rate', 'much', 'prise', 'available', 'order', 'delivery',
    'delivary', 'cake', 'cakes', 'brownie', 'brownies', 'chocolate', 'chocolates',
    'choclate', 'standard', 'premium', 'allergy', 'check', 'kg', 'g', 'gm', 'gram', 'grams',
    '100', '250', '500', '1', '2', '5', '100g', '250g', '500g', '1kg', '2kg', 'size', 'sizes'
  ]);

  const meaningful = tokens.filter((t) => t.length >= 3 && !genericProductWords.has(t));
  if (meaningful.length === 0) return { items: [], score: 0 };

  const askedChocolateNotBrownie =
    hasAnyTerm(tokens, normalized, ['chocolate', 'chocolates', 'choc', 'choclate']) &&
    !hasAnyTerm(tokens, normalized, ['brownie', 'brownies', 'browne']);
  const askedBrownie = hasAnyTerm(tokens, normalized, ['brownie', 'brownies', 'browne']);

  const scored = [];
  for (const p of products) {
    const nameNorm = normalizeText(p.name);
    const nameTokens = nameNorm.split(' ');
    let score = 0;

    if (normalized.includes(nameNorm)) {
      score += 12;
    }

    let tokenHits = 0;
    for (const ut of meaningful) {
      if (
        nameTokens.some(
          (nt) => tokenMatches(ut, nt) || (ut.length >= 5 && nt.startsWith(ut))
        )
      ) {
        score += 6;
        tokenHits++;
      }
    }

    const userAskedJar = hasAnyTerm(tokens, normalized, ['jar', 'jars']);
    const isJar = p.categoryLabel === 'Jar Cakes';
    if (score > 0 && userAskedJar && isJar) score += 3;
    if (score > 0 && !userAskedJar && p.category === 'cakes' && !isJar) score += 1;
    if (score > 0 && askedChocolateNotBrownie && p.category === 'chocolates') score += 2;
    if (score > 0 && askedBrownie && p.category === 'brownies') score += 2;

    if (score >= 4 && (tokenHits >= 1 || normalized.includes(nameNorm))) {
      scored.push({ product: p, score });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  if (scored.length === 0) return { items: [], score: 0 };
  const topScore = scored[0].score;
  return {
    items: scored.filter((s) => s.score >= topScore - 1).map((s) => s.product),
    score: topScore
  };
}

function detectCategory(tokens, normalized) {
  if (hasAnyTerm(tokens, normalized, ['jar cake', 'jar cakes', 'jar', 'jars'])) {
    return 'Jar Cakes';
  }
  if (hasAnyTerm(tokens, normalized, ['standard chocolate', 'standard chocolates', 'plain chocolate'])) {
    return 'Standard Chocolates';
  }
  if (hasAnyTerm(tokens, normalized, ['premium chocolate', 'premium chocolates'])) {
    return 'Premium Chocolates';
  }
  if (hasAnyTerm(tokens, normalized, ['dark chocolate brownie', 'dark chocolate brownies'])) {
    return 'Dark Chocolate Brownies';
  }
  if (hasAnyTerm(tokens, normalized, ['birthday cake', 'anniversary cake'])) {
    return 'Birthday & Anniversary Cakes';
  }
  if (hasAnyTerm(tokens, normalized, ['brownie', 'brownies', 'browne'])) {
    return 'brownies';
  }
  if (hasAnyTerm(tokens, normalized, ['chocolate', 'chocolates', 'choc', 'choclates', 'choclate'])) {
    return 'chocolates';
  }
  if (hasAnyTerm(tokens, normalized, ['cake', 'cakes'])) {
    return 'cakes';
  }
  return null;
}

function getProductsByCategoryKey(catKey) {
  if (['cakes', 'chocolates', 'brownies'].includes(catKey)) {
    return products.filter((p) => p.category === catKey);
  }
  return products.filter((p) => p.categoryLabel === catKey);
}

function formatCategorySummary(catKey, seed, requestedSize = null) {
  const items = getProductsByCategoryKey(catKey);
  if (items.length === 0) return null;

  const list = items.map((p) => formatProductLabel(p, requestedSize)).join(', ');
  const label = catKey === 'cakes' ? 'cakes and jar cakes' : catKey;

  return pickVariation(
    [
      `Our ${label} include: ${list}.`,
      `Here is what we offer in ${label}: ${list}.`,
      `We currently have these ${label}: ${list}.`
    ],
    seed
  );
}

function buildShopIdentityText() {
  return `We are ${shopInfo.shopName}, a homemade cakes, brownies, and chocolates shop in Bangalore since ${shopInfo.establishedYear}. We offer Birthday & Anniversary Cakes (${formatCurrency(1200)}), Jar Cakes (${formatCurrency(150)}), Brownies (${formatCurrency(60)}–${formatCurrency(70)}), Standard Chocolates (${formatCurrency(180)}), and Premium Chocolates (${formatCurrency(550)}).`;
}

/**
 * Generates a grounded, context-aware reply without any external AI API.
 */
export function getLocalAssistantReply(rawInput, prevContext = {}) {
  const raw = String(rawInput || '');
  const normalized = normalizeText(raw);
  const tokens = normalized ? normalized.split(' ') : [];
  const turn = (prevContext.turnCount || 0) + 1;

  const nextContext = {
    lastProductId: prevContext.lastProductId || null,
    lastCategory: prevContext.lastCategory || null,
    lastSize: prevContext.lastSize || null,
    turnCount: turn
  };

  if (!normalized) {
    return {
      text: 'Please type a question about our cakes, brownies, chocolates, prices, or how to order.',
      showWhatsApp: false,
      followUps: [],
      context: nextContext
    };
  }

  const isRegionalSentence = detectRegionalLanguage(raw, tokens);
  const appendRegionalNote = (txt) =>
    isRegionalSentence
      ? `${txt}\n\nI can chat in simple English here, or you can message us on WhatsApp.`
      : txt;

  // 1. Out-of-scope check (homework, coding, medical, legal, politics, etc.)
  const outOfScopeTerms = [
    'homework', 'essay', 'code', 'python', 'javascript', 'react', 'math', 'algebra',
    'medical', 'doctor', 'medicine', 'legal', 'lawyer', 'court', 'politics',
    'election', 'prime minister', 'president', 'weather', 'cricket', 'bitcoin', 'stock market'
  ];
  if (hasAnyTerm(tokens, normalized, outOfScopeTerms)) {
    return {
      text: appendRegionalNote(
        "I can only help with Chockie Ganache's cakes, brownies, chocolates, and orders. If you need help with an order, feel free to message us on WhatsApp."
      ),
      showWhatsApp: true,
      followUps: [],
      context: nextContext
    };
  }

  // 2. Automated assistant identity question ("are you ai", "are you a bot", etc.)
  if (
    hasAnyTerm(tokens, normalized, ['are you a bot', 'are you ai', 'are you human', 'what are you'])
  ) {
    return {
      text: appendRegionalNote(
        "I'm Chockie Assistant, an automated assistant for Chockie Ganache! I can share our homemade cakes, brownies, and chocolate prices, store details, and how to place an order on WhatsApp."
      ),
      showWhatsApp: false,
      followUps: [],
      context: nextContext
    };
  }

  // 3. Pure greetings, thanks, goodbye
  const isGreeting = hasAnyTerm(tokens, normalized, ['hi', 'hello', 'hey', 'namaste', 'vanakkam', 'namaskara', 'good morning', 'good evening']);
  const isThanks = hasAnyTerm(tokens, normalized, ['thank', 'thanks', 'thank you', 'shukriya', 'nandri', 'dhanyawad', 'dhanyavada']);
  const isGoodbye = hasAnyTerm(tokens, normalized, ['bye', 'goodbye', 'see you', 'tata']);

  if (tokens.length <= 3 && isGreeting && !hasAnyTerm(tokens, normalized, ['cake', 'chocolate', 'brownie', 'price', 'order', 'location', 'name'])) {
    return {
      text: appendRegionalNote(
        pickVariation(
          [
            'Hi again! What would you like to know about our cakes, brownies, or chocolates?',
            'Hello! How can I help you with Chockie Ganache today?',
            'Hey there! Ask me about our menu, prices, or how to order.'
          ],
          turn
        )
      ),
      showWhatsApp: false,
      followUps: [],
      context: nextContext
    };
  }

  if (tokens.length <= 4 && isThanks) {
    return {
      text: appendRegionalNote(
        pickVariation(
          [
            "You're very welcome! Let me know if you'd like to check any prices or order details.",
            'Happy to help! Feel free to ask anything else about our homemade treats.'
          ],
          turn
        )
      ),
      showWhatsApp: false,
      followUps: [],
      context: nextContext
    };
  }

  if (tokens.length <= 4 && isGoodbye) {
    return {
      text: appendRegionalNote(
        'Thank you for visiting Chockie Ganache! Whenever you are ready to order, we are right here or on WhatsApp.'
      ),
      showWhatsApp: false,
      followUps: [],
      context: nextContext
    };
  }

  // 4. Score every candidate topic independently
  const requestedSize = detectRequestedSize(raw, normalized);
  if (requestedSize) nextContext.lastSize = requestedSize;
  const productMatch = findMatchingProducts(tokens, normalized);
  const detectedCategory = detectCategory(tokens, normalized);
  const isFollowUpWord = hasAnyTerm(tokens, normalized, ['it', 'this', 'that', 'one', 'dark one', 'same', 'they', 'those']);

  const scores = {
    removed: scoreTermList(tokens, normalized, [
      { term: 'fudge', weight: 9 },
      { term: 'fudges', weight: 9 },
      { term: 'doll cake', weight: 9 }
    ]),
    count: scoreTermList(tokens, normalized, [
      { term: 'how many', weight: 10 },
      { term: 'how manu', weight: 10 },
      { term: 'number of', weight: 9 },
      { term: 'count', weight: 8 },
      { term: 'total', weight: 7 }
    ]),
    allergy: scoreTermList(tokens, normalized, [
      { term: 'eggless', weight: 9 },
      { term: 'sugar free', weight: 9 },
      { term: 'sugarfree', weight: 9 },
      { term: 'vegan', weight: 9 },
      { term: 'allergy', weight: 9 },
      { term: 'allergies', weight: 9 },
      { term: 'nut free', weight: 9 },
      { term: 'ingredients', weight: 8 },
      { term: 'dairy', weight: 8 },
      { term: 'gluten', weight: 8 },
      { term: 'halal', weight: 8 },
      { term: 'egg', weight: 7 }
    ]),
    complaint: scoreTermList(tokens, normalized, [
      { term: 'melted', weight: 9 },
      { term: 'damaged', weight: 9 },
      { term: 'spoiled', weight: 9 },
      { term: 'complaint', weight: 9 },
      { term: 'wrong order', weight: 9 },
      { term: 'issue', weight: 7 },
      { term: 'problem', weight: 7 }
    ]),
    cancel: scoreTermList(tokens, normalized, [
      { term: 'cancel', weight: 9 },
      { term: 'change order', weight: 9 },
      { term: 'change my order', weight: 9 },
      { term: 'modify', weight: 8 },
      { term: 'refund', weight: 8 },
      { term: 'return', weight: 7 }
    ]),
    pre_order: scoreTermList(tokens, normalized, [
      { term: 'pre order', weight: 10 },
      { term: 'pre orders', weight: 10 },
      { term: 'preorder', weight: 10 },
      { term: 'preorders', weight: 10 },
      { term: 'made to order', weight: 10 },
      { term: 'walk in', weight: 9 },
      { term: 'get it today', weight: 10 },
      { term: 'today', weight: 8 }
    ]),
    bulk: scoreTermList(tokens, normalized, [
      { term: 'bulk', weight: 9 },
      { term: 'corporate', weight: 9 },
      { term: 'wholesale', weight: 9 },
      { term: 'large order', weight: 9 }
    ]),
    shop_identity: scoreTermList(tokens, normalized, [
      { term: 'name of this shop', weight: 10 },
      { term: 'shop name', weight: 10 },
      { term: 'what is the name', weight: 10 },
      { term: 'who are you', weight: 9 },
      { term: 'what is this website', weight: 10 },
      { term: 'what is this site', weight: 10 },
      { term: 'what do you sell', weight: 9 },
      { term: 'tell me about the shop', weight: 10 },
      { term: 'tell me about chockie ganache', weight: 10 },
      { term: 'about chockie ganache', weight: 10 },
      { term: 'who runs this', weight: 9 },
      { term: 'since when', weight: 9 },
      { term: 'is it homemade', weight: 9 },
      { term: '2022', weight: 7 },
      { term: 'homemade', weight: 6 },
      { term: 'website', weight: 6 },
      { term: 'name', weight: 6 },
      { term: 'about', weight: 3 },
      { term: 'story', weight: 5 }
    ]),
    location: scoreTermList(tokens, normalized, [
      { term: 'where is', weight: 9 },
      { term: 'located', weight: 9 },
      { term: 'location', weight: 9 },
      { term: 'address', weight: 9 },
      { term: 'directions', weight: 8 },
      { term: 'where', weight: 7 },
      { term: 'map', weight: 6 },
      { term: 'visit', weight: 6 },
      { term: 'pickup', weight: 6 },
      { term: 'kahan', weight: 7 },
      { term: 'enga', weight: 7 },
      { term: 'elli', weight: 7 }
    ]),
    contact: scoreTermList(tokens, normalized, [
      { term: 'contact', weight: 8 },
      { term: 'phone', weight: 8 },
      { term: 'whatsapp', weight: 8 },
      { term: 'whatsap', weight: 8 },
      { term: 'email', weight: 8 },
      { term: 'number', weight: 7 },
      { term: 'call', weight: 7 }
    ]),
    timings: scoreTermList(tokens, normalized, [
      { term: 'when are you open', weight: 9 },
      { term: 'opening hours', weight: 9 },
      { term: 'timings', weight: 8 },
      { term: 'timing', weight: 8 },
      { term: 'hours', weight: 7 },
      { term: 'open', weight: 5 },
      { term: 'closing', weight: 6 }
    ]),
    payment: scoreTermList(tokens, normalized, [
      { term: 'online payment', weight: 9 },
      { term: 'payment', weight: 8 },
      { term: 'upi', weight: 8 },
      { term: 'pay', weight: 6 },
      { term: 'card', weight: 6 },
      { term: 'cod', weight: 7 },
      { term: 'cash', weight: 6 }
    ]),
    custom: requestedSize && !hasAnyTerm(tokens, normalized, ['custom', 'customise', 'customize', 'theme', 'photo cake'])
      ? 0
      : scoreTermList(tokens, normalized, [
          { term: 'custom', weight: 8 },
          { term: 'customise', weight: 8 },
          { term: 'customize', weight: 8 },
          { term: 'photo cake', weight: 9 },
          { term: 'theme', weight: 7 },
          { term: 'size', weight: 6 },
          { term: 'sizes', weight: 6 },
          { term: 'weight', weight: 6 },
          { term: 'weights', weight: 6 },
          { term: 'half kg', weight: 8 },
          { term: '1kg', weight: 8 },
          { term: 'kg', weight: 5 },
          { term: 'gram', weight: 6 },
          { term: 'grams', weight: 6 }
        ]),
    delivery: scoreTermList(tokens, normalized, [
      { term: 'same day', weight: 9 },
      { term: 'delivery', weight: 8 },
      { term: 'delivary', weight: 8 },
      { term: 'deliver', weight: 8 },
      { term: 'shipping', weight: 8 },
      { term: 'tomorrow', weight: 7 },
      { term: 'charges', weight: 7 },
      { term: 'pincode', weight: 7 },
      { term: 'area', weight: 6 },
      { term: 'areas', weight: 6 },
      { term: 'yaavaga', weight: 7 },
      { term: 'kab', weight: 6 }
    ]),
    order: scoreTermList(tokens, normalized, [
      { term: 'how do i order', weight: 9 },
      { term: 'how to order', weight: 9 },
      { term: 'order', weight: 7 },
      { term: 'buy', weight: 6 },
      { term: 'purchase', weight: 6 },
      { term: 'checkout', weight: 7 },
      { term: 'cart', weight: 6 },
      { term: 'kaise', weight: 6 },
      { term: 'eppadi', weight: 6 },
      { term: 'hege', weight: 6 },
      { term: 'madodu', weight: 6 },
      { term: 'karna', weight: 5 },
      { term: 'venum', weight: 5 },
      { term: 'beku', weight: 5 }
    ]),
    occasion: scoreTermList(tokens, normalized, [
      { term: 'birthday', weight: 8 },
      { term: 'anniversary', weight: 8 },
      { term: 'wedding', weight: 8 },
      { term: 'festival', weight: 8 },
      { term: 'diwali', weight: 8 },
      { term: 'christmas', weight: 8 },
      { term: 'kids', weight: 7 },
      { term: 'gifting', weight: 7 },
      { term: 'gift', weight: 6 },
      { term: 'occasion', weight: 7 },
      { term: 'suggest', weight: 6 },
      { term: 'recommend', weight: 6 }
    ]),
    cheapest: scoreTermList(tokens, normalized, [
      { term: 'cheapest', weight: 9 },
      { term: 'lowest price', weight: 9 },
      { term: 'least expensive', weight: 9 },
      { term: 'affordable', weight: 8 },
      { term: 'budget', weight: 7 }
    ]),
    most_premium: scoreTermList(tokens, normalized, [
      { term: 'most premium', weight: 9 },
      { term: 'most expensive', weight: 9 },
      { term: 'costliest', weight: 9 },
      { term: 'highest price', weight: 9 },
      { term: 'luxury', weight: 7 }
    ]),
    all_menu: scoreTermList(tokens, normalized, [
      { term: 'full menu', weight: 9 },
      { term: 'all products', weight: 9 },
      { term: 'menu', weight: 7 },
      { term: 'catalogue', weight: 8 },
      { term: 'catalog', weight: 8 },
      { term: 'everything', weight: 6 }
    ]),
    price: scoreTermList(tokens, normalized, [
      { term: 'price', weight: 7 },
      { term: 'prices', weight: 7 },
      { term: 'prise', weight: 7 },
      { term: 'cost', weight: 7 },
      { term: 'rate', weight: 7 },
      { term: 'how much', weight: 7 },
      { term: 'rupee', weight: 6 },
      { term: 'rupees', weight: 6 },
      { term: 'kitna', weight: 6 },
      { term: 'daam', weight: 6 },
      { term: 'vilai', weight: 6 },
      { term: 'evlo', weight: 6 },
      { term: 'eshtu', weight: 6 }
    ]),
    sizes_info: scoreTermList(tokens, normalized, [
      { term: 'what sizes', weight: 10 },
      { term: 'available sizes', weight: 10 },
      { term: 'size options', weight: 9 },
      { term: 'sizes', weight: 8 },
      { term: 'weights', weight: 7 }
    ]),
    product: productMatch.score,
    category: detectedCategory ? 6 : 0
  };

  // Match FAQ entries
  let matchedFaq = null;
  let faqScore = 0;
  for (const entry of chatFaq) {
    const s = scoreTermList(tokens, normalized, entry.keywords.map((k) => ({ term: k, weight: 8 })));
    if (s > faqScore) {
      faqScore = s;
      matchedFaq = entry;
    }
  }
  scores.faq = faqScore;

  // Build ranked candidate list above confidence threshold (>= 5)
  const MIN_CONFIDENCE = 5;
  const candidates = Object.entries(scores)
    .filter(([, score]) => score >= MIN_CONFIDENCE)
    .sort((a, b) => b[1] - a[1]);

  // Helper to render a single topic into { text, showWhatsApp }
  const renderTopic = (topic) => {
    switch (topic) {
      case 'removed':
        return {
          text: 'Fudges and doll cakes are not on our current menu right now. You can enjoy our homemade chocolates (₹180–₹2,200), rich brownies (₹60–₹350), cakes (from ₹1,200), or jar cakes (₹150), or message us on WhatsApp to check custom requests.',
          showWhatsApp: true
        };

      case 'count': {
        if (detectedCategory === 'Jar Cakes') {
          const jars = getProductsByCategoryKey('Jar Cakes');
          nextContext.lastCategory = 'Jar Cakes';
          return {
            text: `We have ${jars.length} jar cakes (${formatCurrency(150)} each): ${jars.map((p) => p.name).join(', ')}.`,
            showWhatsApp: false
          };
        }
        if (detectedCategory === 'cakes' || detectedCategory === 'Birthday & Anniversary Cakes') {
          const celebration = getProductsByCategoryKey('Birthday & Anniversary Cakes');
          const pricedCount = celebration.filter((p) => !p.priceOnRequest).length;
          const enquiryCount = celebration.length - pricedCount;
          const jars = getProductsByCategoryKey('Jar Cakes');
          nextContext.lastCategory = 'cakes';
          return {
            text: `We have ${celebration.length} celebration cakes (${pricedCount} priced from ${formatCurrency(1200)} and ${enquiryCount} price on request: ${celebration.map((p) => p.name).join(', ')}), and ${jars.length} jar cakes (${formatCurrency(150)} each).`,
            showWhatsApp: false
          };
        }
        if (detectedCategory === 'brownies' || detectedCategory === 'Dark Chocolate Brownies' || detectedCategory === 'Double & Single Chocolate') {
          const brownies = getProductsByCategoryKey('brownies');
          nextContext.lastCategory = 'brownies';
          return {
            text: `We have ${brownies.length} brownies: ${brownies.map((p) => formatProductLabel(p, requestedSize)).join(', ')}.`,
            showWhatsApp: false
          };
        }
        if (detectedCategory === 'chocolates' || detectedCategory === 'Standard Chocolates' || detectedCategory === 'Premium Chocolates') {
          const std = getProductsByCategoryKey('Standard Chocolates');
          const prem = getProductsByCategoryKey('Premium Chocolates');
          nextContext.lastCategory = 'chocolates';
          return {
            text: `We have ${std.length + prem.length} chocolates: ${std.length} Standard Chocolates (from ${formatCurrency(180)}: ${std.map((p) => p.name).join(', ')}) and ${prem.length} Premium Chocolates (from ${formatCurrency(550)}: ${prem.map((p) => p.name).join(', ')}).`,
            showWhatsApp: false
          };
        }
        return {
          text: `We have ${products.length} homemade products in total: 10 celebration cakes (7 from ${formatCurrency(1200)} + 3 price on request), 6 jar cakes (${formatCurrency(150)}), 5 brownies (from ${formatCurrency(60)}–${formatCurrency(70)}), 3 standard chocolates (from ${formatCurrency(180)}), and 8 premium chocolates (from ${formatCurrency(550)}).`,
          showWhatsApp: false
        };
      }

      case 'product': {
        const primary = productMatch.items[0];
        nextContext.lastProductId = primary.id;
        nextContext.lastCategory = primary.categoryLabel;

        const formatSingleProductReply = (item) => {
          if (item.priceOnRequest) {
            const sizePart = requestedSize
              ? ` (${requestedSize})`
              : Array.isArray(item.sizes)
                ? ` (${item.sizes.map((s) => s.size).join(', ')})`
                : '';
            return {
              text: `${item.name}${sizePart} is price on request via WhatsApp. ${item.shortDesc}`,
              showWhatsApp: true
            };
          }

          if (requestedSize && Array.isArray(item.sizes)) {
            const opt = item.sizes.find((s) => s.size === requestedSize);
            if (opt) {
              return {
                text: `${item.name} (${opt.size}) is ${formatCurrency(opt.price)}. ${item.shortDesc}`,
                showWhatsApp: false
              };
            }
          }

          if (Array.isArray(item.sizes) && item.sizes.length > 0) {
            const sizePrices = item.sizes
              .map((s) => `${s.size} ${formatCurrency(s.price)}`)
              .join(' / ');
            return {
              text: `${item.name} (${item.categoryLabel}) starts at ${formatCurrency(item.price)} (${sizePrices}). ${item.shortDesc}`,
              showWhatsApp: false
            };
          }

          return {
            text: pickVariation(
              [
                `${item.name} (${item.categoryLabel}) is ${formatCurrency(item.price)}. ${item.shortDesc}`,
                `Our ${item.name} is priced at ${formatCurrency(item.price)} under ${item.categoryLabel}. ${item.shortDesc}`
              ],
              turn
            ),
            showWhatsApp: false
          };
        };

        if (productMatch.items.length === 1) {
          return formatSingleProductReply(primary);
        }
        const topThree = productMatch.items.slice(0, 3);
        const list = topThree.map((p) => formatProductLabel(p, requestedSize)).join(', ');
        return {
          text: `Here are the matching items: ${list}.`,
          showWhatsApp: topThree.some((p) => p.priceOnRequest)
        };
      }

      case 'category': {
        nextContext.lastCategory = detectedCategory;
        nextContext.lastProductId = null;
        return {
          text: formatCategorySummary(detectedCategory, turn, requestedSize),
          showWhatsApp: false
        };
      }

      case 'sizes_info': {
        if (productMatch.items.length > 0) return renderTopic('product');
        if (isFollowUpWord && nextContext.lastProductId) {
          const p = products.find((item) => item.id === nextContext.lastProductId);
          if (p) {
            if (Array.isArray(p.sizes) && p.sizes.length > 0) {
              const sizeStr = p.priceOnRequest
                ? p.sizes.map((s) => `${s.size} (price on request)`).join(', ')
                : p.sizes.map((s) => `${s.size} (${formatCurrency(s.price)})`).join(', ');
              return {
                text: `${p.name} is available in: ${sizeStr}.`,
                showWhatsApp: Boolean(p.priceOnRequest)
              };
            }
            return {
              text: `${p.name} comes in a single-serve jar at ${formatCurrency(p.price)}.`,
              showWhatsApp: false
            };
          }
        }
        return {
          text: 'Standard chocolates and premium chocolates come in 250 g, 500 g, and 1 kg. Brownies come in 100 g, 250 g, and 500 g. Celebration cakes come in 1 kg, 1.5 kg, and 2 kg, and jar cakes come in a single-serve jar.',
          showWhatsApp: false
        };
      }

      case 'cheapest': {
        const priced = products
          .filter((p) => p.price !== null && p.price !== undefined)
          .sort((a, b) => a.price - b.price);
        const cheapest = priced[0];
        nextContext.lastProductId = cheapest.id;
        nextContext.lastCategory = cheapest.categoryLabel;
        return {
          text: `Our most affordable treat is the ${cheapest.name} (${cheapest.defaultSize || '100 g'}) at ${formatCurrency(cheapest.price)}, and all other brownies start at ${formatCurrency(70)}. Jar cakes are ${formatCurrency(150)}.`,
          showWhatsApp: false
        };
      }

      case 'most_premium':
        return {
          text: `Our Birthday & Anniversary Cakes start at ${formatCurrency(1200)} (up to ${formatCurrency(2400)} for 2 kg), and our Premium Chocolates start at ${formatCurrency(550)} (250 g ${formatCurrency(550)}, 500 g ${formatCurrency(1100)}, 1 kg ${formatCurrency(2200)}).`,
          showWhatsApp: false
        };

      case 'all_menu':
        return {
          text: `We offer Birthday & Anniversary Cakes (${formatCurrency(1200)}), Jar Cakes (${formatCurrency(150)}), Brownies (${formatCurrency(60)}–${formatCurrency(70)}), Standard Chocolates (${formatCurrency(180)}), and Premium Chocolates (${formatCurrency(550)}). Which category would you like to see in full?`,
          showWhatsApp: false
        };

      case 'price': {
        if (productMatch.items.length > 0) return renderTopic('product');
        if (detectedCategory) return renderTopic('category');
        if ((isFollowUpWord || requestedSize) && nextContext.lastProductId) {
          const p = products.find((item) => item.id === nextContext.lastProductId);
          if (p) {
            if (p.priceOnRequest) {
              return {
                text: `${p.name}${requestedSize ? ` (${requestedSize})` : ''} is price on request via WhatsApp.`,
                showWhatsApp: true
              };
            }
            if (requestedSize && Array.isArray(p.sizes)) {
              const opt = p.sizes.find((s) => s.size === requestedSize);
              if (opt) return { text: `${p.name} (${opt.size}) is ${formatCurrency(opt.price)}.`, showWhatsApp: false };
            }
            return { text: `${p.name} is ${formatCurrency(p.price)}.`, showWhatsApp: false };
          }
        }
        if ((isFollowUpWord || requestedSize) && nextContext.lastCategory) {
          const summary = formatCategorySummary(nextContext.lastCategory, turn, requestedSize);
          if (summary) return { text: summary, showWhatsApp: false };
        }
        return {
          text: `Our Standard Chocolates start at ${formatCurrency(180)}, Premium Chocolates at ${formatCurrency(550)}, Brownies at ${formatCurrency(60)}–${formatCurrency(70)}, Jar Cakes at ${formatCurrency(150)}, and Birthday & Anniversary Cakes at ${formatCurrency(1200)}.`,
          showWhatsApp: false
        };
      }

      case 'shop_identity':
        return { text: buildShopIdentityText(), showWhatsApp: false };

      case 'location':
        return { text: `We are at ${shopInfo.address}.`, showWhatsApp: false };

      case 'contact':
        return {
          text: `You can reach ${shopInfo.shopName} on Call/WhatsApp at ${shopInfo.phone}, or email ${shopInfo.emails.join(' / ')}.`,
          showWhatsApp: true
        };

      case 'timings':
        return {
          text: 'We do not have fixed opening hours listed here. Please message us on WhatsApp to confirm pickup or delivery timings.',
          showWhatsApp: true
        };

      case 'order': {
        let prefix = '';
        if (isFollowUpWord && nextContext.lastProductId && productMatch.items.length === 0) {
          const p = products.find((item) => item.id === nextContext.lastProductId);
          if (p) {
            const pInfo = p.priceOnRequest ? '(price on request)' : `(${formatCurrency(p.price)})`;
            prefix = `Yes, you can order ${p.name} ${pInfo}! `;
          }
        }
        return {
          text: `${prefix}To order: 1) Add items to your cart on the website. 2) Open the Cart and fill in your name, mobile number, delivery address, and a delivery date from tomorrow onwards. 3) Tap "Proceed to WhatsApp Order" so our team can confirm your order on WhatsApp.`,
          showWhatsApp: true
        };
      }

      case 'pre_order':
        return {
          text: shopInfo.preOrderPolicy,
          showWhatsApp: true
        };

      case 'delivery':
        return {
          text: 'Pre-orders only: deliveries or pickups are scheduled from tomorrow onwards (no same-day or walk-in orders). Delivery areas and any delivery charges are confirmed directly on WhatsApp when you place your order.',
          showWhatsApp: true
        };

      case 'payment':
        return {
          text: 'There is no online payment on the website. Once you send your cart on WhatsApp, we confirm availability, total amount, and payment details there.',
          showWhatsApp: true
        };

      case 'custom':
        return {
          text: 'Custom cake designs, messages, and specific sizes or weights are confirmed directly on WhatsApp before we start preparing your order.',
          showWhatsApp: true
        };

      case 'allergy':
        return {
          text: 'I cannot confirm ingredients, eggless/vegan/sugar-free options, or allergen safety here. Please check directly with our team on WhatsApp before ordering.',
          showWhatsApp: true
        };

      case 'bulk':
        return {
          text: 'We accept bulk and corporate gifting orders! Please share your quantity and preferred date with us on WhatsApp or through the Contact page form.',
          showWhatsApp: true
        };

      case 'cancel':
        return {
          text: shopInfo.cancellationPolicy,
          showWhatsApp: true
        };

      case 'complaint':
        return {
          text: "I'm sorry to hear you had an issue! Please message us right away on WhatsApp with your order details and photos so our team can help resolve it.",
          showWhatsApp: true
        };

      case 'occasion':
        if (hasAnyTerm(tokens, normalized, ['birthday', 'anniversary', 'kids'])) {
          return {
            text: `For birthdays, anniversaries, or kids' celebrations, our Birthday & Anniversary Cakes (${formatCurrency(1200)}: Red Velvet, Chocolate Truffle, Chocolate Mousse, Black Forest, White Forest, and Pineapple) or Jar Cakes (${formatCurrency(150)}) are popular picks!`,
            showWhatsApp: false
          };
        }
        return {
          text: `For weddings, festivals, or gifting, our Premium Chocolates (${formatCurrency(550)}), Standard Chocolates (${formatCurrency(180)}), and Brownies (${formatCurrency(60)}–${formatCurrency(70)}) are great choices. For custom gift orders, message us on WhatsApp.`,
          showWhatsApp: true
        };

      case 'faq':
        return matchedFaq
          ? { text: matchedFaq.answer, showWhatsApp: Boolean(matchedFaq.showWhatsApp) }
          : null;

      default:
        return null;
    }
  };

  // Context-only follow-ups when no main topic scored >= MIN_CONFIDENCE
  if (candidates.length === 0) {
    if (requestedSize && nextContext.lastProductId) {
      const p = products.find((item) => item.id === nextContext.lastProductId);
      if (p) {
        if (p.priceOnRequest) {
          return {
            text: appendRegionalNote(`${p.name} (${requestedSize}) is price on request via WhatsApp.`),
            showWhatsApp: true,
            followUps: [],
            context: nextContext
          };
        }
        const opt = Array.isArray(p.sizes) ? p.sizes.find((s) => s.size === requestedSize) : null;
        if (opt) {
          return {
            text: appendRegionalNote(`${p.name} (${opt.size}) is ${formatCurrency(opt.price)}.`),
            showWhatsApp: false,
            followUps: [],
            context: nextContext
          };
        }
      }
    }

    if (requestedSize && nextContext.lastCategory) {
      const summary = formatCategorySummary(nextContext.lastCategory, turn, requestedSize);
      if (summary) {
        return {
          text: appendRegionalNote(summary),
          showWhatsApp: false,
          followUps: [],
          context: nextContext
        };
      }
    }

    if (isFollowUpWord && tokens.includes('dark') && nextContext.lastCategory) {
      const darkMatch = products.find(
        (p) =>
          p.name.toLowerCase().includes('dark') &&
          (p.category === nextContext.lastCategory || p.categoryLabel === nextContext.lastCategory)
      );
      if (darkMatch) {
        nextContext.lastProductId = darkMatch.id;
        return {
          text: appendRegionalNote(`${darkMatch.name} is ${formatCurrency(darkMatch.price)}. ${darkMatch.shortDesc}`),
          showWhatsApp: false,
          followUps: [],
          context: nextContext
        };
      }
    }

    if (isFollowUpWord && (nextContext.lastProductId || nextContext.lastCategory)) {
      const targetName = nextContext.lastProductId
        ? products.find((p) => p.id === nextContext.lastProductId)?.name
        : nextContext.lastCategory;
      if (targetName) {
        return {
          text: appendRegionalNote(
            `You can add ${targetName} to your cart, enter your delivery address and a date from tomorrow onwards, and send your order on WhatsApp.`
          ),
          showWhatsApp: true,
          followUps: [],
          context: nextContext
        };
      }
    }

    return {
      text: appendRegionalNote("I'm not sure about that one. Our team can help you on WhatsApp."),
      showWhatsApp: true,
      followUps: [],
      context: nextContext
    };
  }

  // Pick single best topic
  const [primaryTopic] = candidates[0];
  const primaryOut = renderTopic(primaryTopic);
  const replyParts = [primaryOut.text];
  let showWhatsApp = primaryOut.showWhatsApp;

  // Add a second topic ONLY if the message clearly asks two separate questions and the second topic is strong
  const hasExplicitConjunction = /\b(and|also|plus)\b|&|,|\?.*\?/.test(normalized);
  if (hasExplicitConjunction && candidates.length > 1) {
    const redundantPairs = new Set([
      'product:price', 'price:product',
      'category:price', 'price:category',
      'count:category', 'category:count',
      'product:category', 'category:product',
      'shop_identity:category', 'category:shop_identity',
      'shop_identity:all_menu', 'all_menu:shop_identity'
    ]);

    for (let i = 1; i < candidates.length; i++) {
      const [secTopic, secScore] = candidates[i];
      if (secScore < 7) continue;
      if (redundantPairs.has(`${primaryTopic}:${secTopic}`)) continue;
      // Never append unrelated filler to count or shop_identity
      if (primaryTopic === 'count' || primaryTopic === 'shop_identity') continue;

      const secOut = renderTopic(secTopic);
      if (secOut) {
        replyParts.push(secOut.text);
        showWhatsApp = showWhatsApp || secOut.showWhatsApp;
      }
      break;
    }
  }

  return {
    text: appendRegionalNote(replyParts.join(' ')),
    showWhatsApp,
    followUps: [],
    context: nextContext
  };
}
