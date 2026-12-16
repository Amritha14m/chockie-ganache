import { describe, it, expect } from 'vitest';
import { getLocalAssistantReply } from '../services/localAssistant';

const SAMPLE_CASES = [
  // Greetings, thanks, goodbye, identity (1-6)
  { q: 'hi', expectRegex: /Hi again|Hello|Hey there/i },
  { q: 'hello!', expectRegex: /Hi again|Hello|Hey there/i },
  { q: 'thanks a lot', expectRegex: /welcome|help/i },
  { q: 'bye', expectRegex: /visiting Chockie Ganache/i },
  { q: 'who are you?', expectRegex: /Chockie Ganache/i },
  { q: 'are you ai?', expectRegex: /automated assistant/i },

  // Categories & full menu (7-14)
  { q: 'what cakes do you have?', expectRegex: /Red Velvet Cake.*₹1,200/i },
  { q: 'cakes list', expectRegex: /Black Forest Cake.*₹1,200/i },
  { q: 'show me jar cakes', expectRegex: /Red Velvet Jar Cake.*₹150/i },
  { q: 'brownies list', expectRegex: /Dark Chocolate Brownie.*₹60/i },
  { q: 'what chocolates do you sell?', expectRegex: /Plain Dark.*₹180/i },
  { q: 'standard chocolates', expectRegex: /Plain Milk.*₹180/i },
  { q: 'premium chocolates', expectRegex: /Dark Roasted Almond.*₹220/i },
  { q: 'full menu', expectRegex: /₹1,200.*₹150/i },

  // Specific product prices & misspellings (15-28)
  { q: 'Red Velvet Cake price', expectRegex: /₹1,200/i },
  { q: 'red velvt cake prise', expectRegex: /₹1,200/i },
  { q: 'Chocolate Truffle Cake', expectRegex: /₹1,200/i },
  { q: 'Chocolate Mousse Jar Cake', expectRegex: /₹150/i },
  { q: 'Pineapple Jar Cake cost', expectRegex: /₹150/i },
  { q: 'Dark Chocolate Walnut Brownie', expectRegex: /₹70/i },
  { q: 'walnut browne price', expectRegex: /₹70/i },
  { q: 'Dark Chocolate Cashewnut Brownie', expectRegex: /₹70/i },
  { q: 'Dark Chocolate Brownie', expectRegex: /₹60/i },
  { q: 'Double Chocolate Brownie', expectRegex: /₹70/i },
  { q: 'Single Chocolate Brownie', expectRegex: /₹70/i },
  { q: 'Almond Crunch choclate', expectRegex: /₹220/i },
  { q: 'Fruit & Nut', expectRegex: /₹220/i },
  { q: 'Plain White', expectRegex: /₹180/i },

  // Cheapest, most premium, short messages (29-33)
  { q: 'cheapest item?', expectRegex: /Dark Chocolate Brownie.*₹60/i },
  { q: 'most premium?', expectRegex: /₹1,200.*₹220/i },
  { q: 'price?', expectRegex: /₹180.*₹220/i },
  { q: 'location', expectRegex: /Balaji Layout, Tata Nagar Circle, Bangalore - 560094/i },
  { q: 'contact', expectRegex: /\+91-9035405857/i },

  // Occasions (34-39)
  { q: 'what should I pick for a birthday?', expectRegex: /Birthday & Anniversary Cakes.*₹1,200/i },
  { q: 'anniversary gift ideas', expectRegex: /Birthday & Anniversary Cakes.*₹1,200/i },
  { q: 'wedding favours', expectRegex: /Premium Chocolates.*₹220/i },
  { q: 'diwali festival gifting', expectRegex: /Premium Chocolates/i },
  { q: 'something for kids party', expectRegex: /Jar Cakes.*₹150/i },
  { q: 'corporate gifting', expectRegex: /bulk and corporate/i },

  // Ordering, delivery, payment, custom, allergy (40-49)
  { q: 'how do I order?', expectRegex: /Add items to your cart.*tomorrow onwards.*WhatsApp/i },
  { q: 'delivary tomorrow?', expectRegex: /tomorrow onwards.*no same-day/i },
  { q: 'same day delivery possible?', expectRegex: /no same-day or walk-in orders/i },
  { q: 'do you have online payment or UPI on site?', expectRegex: /no online payment on the website/i },
  { q: 'custom theme cake 2kg?', expectRegex: /Custom cake designs.*confirmed directly on WhatsApp/i },
  { q: 'is it eggless?', expectRegex: /cannot confirm ingredients.*WhatsApp/i },
  { q: 'any sugar free or vegan options?', expectRegex: /cannot confirm ingredients.*WhatsApp/i },
  { q: 'nut allergy check', expectRegex: /allergen safety.*WhatsApp/i },
  { q: 'opening timings?', expectRegex: /fixed opening hours.*WhatsApp/i },
  { q: 'where is your shop & get directions?', expectRegex: /^We are at Balaji Layout, Tata Nagar Circle, Bangalore - 560094\.$/i },

  // About, bulk, cancel, removed items, complaints, FAQ, out-of-scope (50-58)
  { q: 'tell me about Chockie Ganache', expectRegex: /homemade.*since 2022/i },
  { q: 'bulk order for 50 boxes', expectRegex: /bulk and corporate.*WhatsApp/i },
  { q: 'how to cancel my order?', expectRegex: /Changes and cancellations must be requested on WhatsApp/i },
  { q: 'do you have cheesecake or fudge?', expectRegex: /not on our current menu/i },
  { q: 'my order arrived melted!', expectRegex: /sorry.*WhatsApp/i },
  { q: 'what is the shelf life?', expectRegex: /storage tips and shelf life/i },
  { q: 'whatsap number?', expectRegex: /\+91-9035405857/i },
  { q: 'solve my math homework', expectRegex: /can only help with Chockie Ganache/i },
  { q: 'write python code for me', expectRegex: /can only help with Chockie Ganache/i },

  // Combined question (59)
  { q: 'price and delivery of red velvet cake', expectRegex: /₹1,200.*tomorrow onwards/i },

  // Hinglish, Tamil, Kannada transliterations (60-63)
  { q: 'red velvet cake ka rate kitna hai?', expectRegex: /₹1,200.*simple English/is },
  { q: 'chocolates vilai evlo?', expectRegex: /₹180.*simple English/is },
  { q: 'shop elli ideya?', expectRegex: /Balaji Layout.*simple English/is },
  { q: 'order hege madodu?', expectRegex: /WhatsApp.*simple English/is },

  // Count questions (64-68)
  { q: 'how many cakes are there', expectRegex: /9 celebration cakes.*6 jar cakes/i },
  { q: 'how many jar cakes do you have?', expectRegex: /6 jar cakes/i },
  { q: 'how many brownies?', expectRegex: /5 brownies/i },
  { q: 'how many chocolates?', expectRegex: /8 chocolates/i },
  { q: 'how many products in total?', expectRegex: /28 homemade products/i },

  // Shop identity, strict location, typos, short & one-word questions (69-108)
  { q: 'where is this shop located', expectRegex: /^We are at Balaji Layout, Tata Nagar Circle, Bangalore - 560094\.$/i },
  { q: 'what is the name of this shop', expectRegex: /We are Chockie Ganache, a homemade cakes, brownies, and chocolates shop in Bangalore since 2022/i },
  { q: 'shop name', expectRegex: /Chockie Ganache/i },
  { q: 'what is this website', expectRegex: /Chockie Ganache/i },
  { q: 'what do you sell', expectRegex: /Chockie Ganache.*Birthday & Anniversary Cakes/i },
  { q: 'tell me about the shop', expectRegex: /Chockie Ganache.*2022/i },
  { q: 'who runs this', expectRegex: /Chockie Ganache/i },
  { q: 'since when', expectRegex: /2022/i },
  { q: 'is it homemade', expectRegex: /homemade cakes, brownies, and chocolates/i },
  { q: 'how manu cakes are there', expectRegex: /^We have 9 celebration cakes.*6 jar cakes.*$/i },
  { q: 'cakes', expectRegex: /Red Velvet Cake.*₹1,200/i },
  { q: 'brownies', expectRegex: /Dark Chocolate Brownie.*₹60/i },
  { q: 'chocolates', expectRegex: /Plain Dark.*₹180/i },
  { q: 'jars', expectRegex: /Red Velvet Jar Cake.*₹150/i },
  { q: 'address', expectRegex: /^We are at Balaji Layout, Tata Nagar Circle, Bangalore - 560094\.$/i },
  { q: 'where?', expectRegex: /^We are at Balaji Layout, Tata Nagar Circle, Bangalore - 560094\.$/i },
  { q: 'delivery', expectRegex: /tomorrow onwards.*no same-day/i },
  { q: 'payment', expectRegex: /no online payment/i },
  { q: 'upi', expectRegex: /no online payment/i },
  { q: 'eggless', expectRegex: /cannot confirm ingredients/i },
  { q: 'vegan', expectRegex: /cannot confirm ingredients/i },
  { q: 'custom', expectRegex: /Custom cake designs/i },
  { q: 'timings', expectRegex: /fixed opening hours/i },
  { q: 'email', expectRegex: /Info@chockieganache\.com/i },
  { q: 'phone', expectRegex: /\+91-9035405857/i },
  { q: 'menu', expectRegex: /Birthday & Anniversary Cakes.*₹1,200/i },
  { q: 'cheapest', expectRegex: /Dark Chocolate Brownie.*₹60/i },
  { q: 'truffle', expectRegex: /Chocolate Truffle.*₹1,200/i },
  { q: 'black forest', expectRegex: /Black Forest.*₹1,200/i },
  { q: 'white forest', expectRegex: /White Forest.*₹1,200/i },
  { q: 'pineapple', expectRegex: /Pineapple.*₹1,200/i },
  { q: 'mousse', expectRegex: /Chocolate Mousse.*₹1,200/i },
  { q: 'cashew browne', expectRegex: /Dark Chocolate Cashewnut Brownie.*₹70/i },
  { q: 'duble choclate brownie', expectRegex: /Double Chocolate Brownie.*₹70/i },
  { q: 'almond', expectRegex: /Dark Roasted Almond.*₹220/i },
  { q: 'nut milk', expectRegex: /Nut Milk.*₹220/i },
  { q: 'crunchy milk', expectRegex: /Crunchy Milk.*₹220/i },
  { q: 'locaton?', expectRegex: /^We are at Balaji Layout, Tata Nagar Circle, Bangalore - 560094\.$/i },
  { q: 'adress pls', expectRegex: /^We are at Balaji Layout, Tata Nagar Circle, Bangalore - 560094\.$/i },
  { q: 'do you have macarons?', expectRegex: /I'm not sure about that one\. Our team can help you on WhatsApp\./i },

  // Size-based pricing & 3 new cakes (109-115)
  { q: 'price of a 2 kg red velvet cake', expectRegex: /Red Velvet Cake \(2 kg\) is ₹2,400/i },
  { q: 'how much is 250 g of dark chocolate', expectRegex: /Plain Dark \(250 g: ₹180\)/i },
  { q: 'do you have carrot cake', expectRegex: /Carrot Cake.*price on request via WhatsApp/i },
  { q: 'what sizes are available', expectRegex: /250 g, 500 g, and 1 kg.*1 kg, 1\.5 kg, and 2 kg/i },
  { q: 'what is the price of the coconut cake', expectRegex: /Coconut Chocolate Cake.*price on request via WhatsApp/i },
  { q: 'do you have chocolate tub cake?', expectRegex: /Chocolate Tub Cake.*price on request via WhatsApp/i },
  { q: 'how much for 500 g brownies', expectRegex: /Dark Chocolate Walnut Brownie \(500 g: ₹350\).*Dark Chocolate Brownie \(500 g: ₹300\)/i },
  { q: 'Are all orders pre-orders?', expectRegex: /pre-orders only.*no same-day or walk-in orders/i },
  { q: 'Can I get it today?', expectRegex: /pre-orders only.*no same-day or walk-in orders/i },
  { q: 'Can I cancel or change my order?', expectRegex: /Changes and cancellations must be requested on WhatsApp as early as possible/i }
];

describe('Local Automated Assistant — 60+ Customer Questions & Follow-ups', () => {
  it('answers all 108 single-turn questions accurately without inventing facts, URLs, or old product names', () => {
    for (const { q, expectRegex } of SAMPLE_CASES) {
      const res = getLocalAssistantReply(q, {});
      expect(res.text, `Failed on question: "${q}"`).toMatch(expectRegex);
      expect(res.text).not.toMatch(/Classic Dark Chocolate Ganache Cake|Square Chocolate Ganache Cake|Pink Rosette Doll Cake/i);
      expect(res.text).not.toMatch(/http|google\.com|Get Directions/i);
      expect(res.followUps.length).toBeGreaterThanOrEqual(0);
    }
  });

  it('enforces single-topic precision, WhatsApp button rules, and confidence threshold', () => {
    const loc = getLocalAssistantReply('where is this shop located', {});
    expect(loc.text).toBe('We are at Balaji Layout, Tata Nagar Circle, Bangalore - 560094.');
    expect(loc.text).not.toMatch(/delivery|tomorrow|order/i);
    expect(loc.showWhatsApp).toBe(false);

    const shopName = getLocalAssistantReply('what is the name of this shop', {});
    expect(shopName.text).toContain('Chockie Ganache');
    expect(shopName.text).not.toMatch(/Balaji Layout|delivery|tomorrow/i);
    expect(shopName.showWhatsApp).toBe(false);

    const cakesCount = getLocalAssistantReply('how manu cakes are there', {});
    expect(cakesCount.text).toMatch(/9 celebration cakes.*6 jar cakes/i);
    expect(cakesCount.text).not.toMatch(/Balaji Layout|custom|Get Directions/i);
    expect(cakesCount.showWhatsApp).toBe(false);

    const coconut = getLocalAssistantReply('what is the price of the coconut cake', {});
    expect(coconut.text).toMatch(/Coconut Chocolate Cake.*price on request via WhatsApp/i);
    expect(coconut.showWhatsApp).toBe(true);

    const priceOnly = getLocalAssistantReply('Red Velvet Cake price', {});
    expect(priceOnly.text).toContain('₹1,200');
    expect(priceOnly.text).not.toMatch(/tomorrow onwards|no same-day/i);
    expect(priceOnly.showWhatsApp).toBe(false);

    const deliveryOnly = getLocalAssistantReply('delivery', {});
    expect(deliveryOnly.text).toMatch(/tomorrow onwards/i);
    expect(deliveryOnly.text).not.toMatch(/₹1,200|₹180/);
    expect(deliveryOnly.showWhatsApp).toBe(true);

    const unknown = getLocalAssistantReply('do you sell pizza?', {});
    expect(unknown.text).toBe("I'm not sure about that one. Our team can help you on WhatsApp.");
    expect(unknown.showWhatsApp).toBe(true);
  });

  it('maintains multi-turn conversation context for follow-up questions (64-66)', () => {
    // Turn 1: Ask about Standard Chocolates
    const t1 = getLocalAssistantReply('Show me standard chocolates', {});
    expect(t1.text).toMatch(/Plain Dark.*₹180/i);

    // Turn 2: Follow-up "what about the dark one?"
    const t2 = getLocalAssistantReply('what about the dark one?', t1.context);
    expect(t2.text).toMatch(/Plain Dark.*₹180/i);

    // Turn 3: Follow-up "can I order it?"
    const t3 = getLocalAssistantReply('can I order it?', t2.context);
    expect(t3.text).toMatch(/Plain Dark.*cart.*WhatsApp/i);
    expect(t3.showWhatsApp).toBe(true);

    // Turn 4: Switch to jar cakes -> "and jar cakes?"
    const t4 = getLocalAssistantReply('and jar cakes?', t3.context);
    expect(t4.text).toMatch(/Red Velvet Jar Cake.*₹150/i);

    // Turn 5: Ask about Red Velvet Cake then follow up with "what about 2 kg?"
    const t5 = getLocalAssistantReply('Red Velvet Cake', {});
    expect(t5.text).toMatch(/1 kg ₹1,200.*2 kg ₹2,400/i);
    const t6 = getLocalAssistantReply('what about 2 kg?', t5.context);
    expect(t6.text).toMatch(/Red Velvet Cake \(2 kg\) is ₹2,400/i);
  });
});
