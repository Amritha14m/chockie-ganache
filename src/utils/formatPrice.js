export function formatCurrency(amount) {
  if (amount === null || amount === undefined || Number.isNaN(Number(amount))) {
    return 'Price to be confirmed';
  }
  return `₹${Number(amount).toLocaleString('en-IN')}`;
}

export function formatProductPrice(product) {
  if (!product || product.price === null || product.price === undefined) {
    return 'Price to be confirmed';
  }
  return `${formatCurrency(product.price)} / ${product.unit}`;
}
