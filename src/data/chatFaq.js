/**
 * Editable extra Q&A entries for the Chockie Assistant.
 * Add new objects here with keywords and an answer (no code changes needed).
 */
export const chatFaq = [
  {
    id: 'shelf-life',
    keywords: ['shelf life', 'how long', 'fresh', 'store', 'storage', 'refrigerate', 'fridge'],
    answer:
      'Our cakes, brownies, and chocolates are freshly homemade without commercial preservatives. For exact storage tips and shelf life for your item, please check with our team on WhatsApp.',
    showWhatsApp: true,
    followUps: ['How do I order?', 'What cakes do you have?']
  },
  {
    id: 'gifting-wrap',
    keywords: ['gift wrap', 'hamper', 'hampers', 'box', 'packaging', 'ribbon'],
    answer:
      'Our chocolates, brownies, and jar cakes make lovely gifts! For custom gift boxes, hampers, or festive packaging options, please message us on WhatsApp so we can share what is available.',
    showWhatsApp: true,
    followUps: ['Prices of chocolates', 'Bulk or corporate orders']
  }
];
