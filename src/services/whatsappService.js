import { siteConfig } from '../config/siteConfig';
import { formatCurrency } from '../utils/formatPrice';

export function buildGeneralWhatsAppUrl(customText) {
  const text = customText || siteConfig.whatsappDefaultGreeting;
  return `https://wa.me/${siteConfig.whatsappNumber}?text=${encodeURIComponent(text)}`;
}

export function buildWhatsAppOrderMessage(cartItems, customer) {
  const lines = [
    'New Pre-order from Chockie Ganache website',
    '',
    'Hello Chockie Ganache! I would like to place a pre-order enquiry (Pre-order only).',
    '',
    'CUSTOMER DETAILS',
    `Name: ${customer.name.trim()}`,
    `Mobile: ${customer.phone.trim()}`
  ];

  if (customer.email && customer.email.trim()) {
    lines.push(`Email: ${customer.email.trim()}`);
  }

  lines.push(`Order Type: ${customer.orderType}`);

  if (customer.deliveryAddress && customer.deliveryAddress.trim()) {
    lines.push(`Delivery Address: ${customer.deliveryAddress.trim()}`);
  }

  if (customer.preferredDate && customer.preferredDate.trim()) {
    lines.push(`Delivery / Pickup Date: ${customer.preferredDate.trim()}`);
  }

  lines.push('', 'ORDER DETAILS', '');

  let estimatedTotal = 0;

  cartItems.forEach((item, index) => {
    const qty = Number(item.qty) || 1;
    const unitPrice = Number(item.price);
    const hasPrice = !Number.isNaN(unitPrice) && item.price !== null && item.price !== undefined;
    const lineTotal = hasPrice ? unitPrice * qty : 0;
    if (hasPrice) estimatedTotal += lineTotal;

    lines.push(`${index + 1}. ${item.name}${item.size ? ` (${item.size})` : ''}`);
    lines.push(
      hasPrice
        ? `Quantity: ${qty} (${formatCurrency(lineTotal)})`
        : `Quantity: ${qty}`
    );
    lines.push('');
  });

  if (estimatedTotal > 0) {
    lines.push(`Estimated Total: ${formatCurrency(estimatedTotal)}`, '');
  }

  lines.push('Additional Instructions:');
  lines.push(
    customer.notes && customer.notes.trim()
      ? customer.notes.trim()
      : 'Please share availability and order confirmation details.'
  );
  lines.push('', 'Agreed to Terms and Conditions: Yes');
  lines.push('', 'Thank you!');

  return lines.join('\n');
}

export function buildWhatsAppOrderUrl(cartItems, customer) {
  const message = buildWhatsAppOrderMessage(cartItems, customer);
  return `https://wa.me/${siteConfig.whatsappNumber}?text=${encodeURIComponent(message)}`;
}
