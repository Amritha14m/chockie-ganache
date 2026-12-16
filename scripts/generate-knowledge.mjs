import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { products } from '../src/data/products.js';
import { shopInfo } from '../src/data/shopInfo.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const outFile = path.join(rootDir, 'chat-worker', 'src', 'knowledge.generated.js');

const grouped = new Map();
for (const p of products) {
  const key = p.categoryLabel;
  if (!grouped.has(key)) grouped.set(key, []);
  if (p.priceOnRequest || p.price === null || p.price === undefined) {
    const sizeNames = Array.isArray(p.sizes) ? ` (${p.sizes.map((s) => s.size).join(', ')})` : '';
    grouped.get(key).push(`${p.name}${sizeNames}: Price on request via WhatsApp`);
  } else if (Array.isArray(p.sizes) && p.sizes.length > 0) {
    const sizePrices = p.sizes.map((s) => `${s.size} ₹${Number(s.price).toLocaleString('en-IN')}`).join(' / ');
    grouped.get(key).push(`${p.name}: ${sizePrices}`);
  } else {
    grouped.get(key).push(`${p.name}: ₹${Number(p.price).toLocaleString('en-IN')}`);
  }
}

const productLines = [];
for (const [categoryLabel, items] of grouped.entries()) {
  productLines.push(`${categoryLabel}:`);
  for (const line of items) {
    productLines.push(`- ${line}`);
  }
}

const knowledgeText = [
  `SHOP FACTS`,
  `- Shop name: ${shopInfo.shopName}`,
  `- Specialty: ${shopInfo.summary}`,
  `- Address: ${shopInfo.address}`,
  `- Phone and WhatsApp: ${shopInfo.phone}`,
  `- Emails: ${shopInfo.emails.join(', ')}`,
  `- Ordering: ${shopInfo.orderingProcess}`,
  `- Delivery: ${shopInfo.deliveryPolicy}`,
  `- Payment: ${shopInfo.paymentPolicy}`,
  `- Custom orders: ${shopInfo.customOrders}`,
  `- Contact page: ${shopInfo.contactPageFeatures}`,
  `- Note: ${shopInfo.missingDetailsNote}`,
  '',
  'PRODUCT CATALOGUE (ONLY THESE PRODUCTS AND PRICES EXIST)',
  ...productLines
].join('\n');

fs.mkdirSync(path.dirname(outFile), { recursive: true });
fs.writeFileSync(
  outFile,
  `// Auto-generated at build time from src/data/products.js and src/data/shopInfo.js\nexport const KNOWLEDGE_TEXT = ${JSON.stringify(knowledgeText)};\n`,
  'utf8'
);

console.log(`Generated ${path.relative(rootDir, outFile)} (${products.length} products)`);
