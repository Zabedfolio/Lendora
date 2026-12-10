const API_ORIGIN = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1').replace(
  /\/api\/v1\/?$/,
  ''
);

export function resolveImageUrl(url) {
  if (!url) return 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=800&q=80';
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  return `${API_ORIGIN}${url.startsWith('/') ? '' : '/'}${url}`;
}

export function formatCurrency(amount) {
  return `$${Number(amount || 0).toFixed(2)}`;
}

export function calculateInclusiveDays(startDateStr, endDateStr) {
  if (!startDateStr || !endDateStr) return 0;
  const start = new Date(`${startDateStr}T00:00:00Z`);
  const end = new Date(`${endDateStr}T00:00:00Z`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end < start) return 0;
  return Math.floor((end - start) / (24 * 60 * 60 * 1000)) + 1;
}

export function calculatePreviewPricing(pricePerDay, startDateStr, endDateStr, feePercent = 5) {
  const days = calculateInclusiveDays(startDateStr, endDateStr);
  const subtotal = Math.round(days * Number(pricePerDay || 0) * 100) / 100;
  const serviceFee = Math.round(subtotal * (feePercent / 100) * 100) / 100;
  const totalPrice = Math.round((subtotal + serviceFee) * 100) / 100;
  return { days, subtotal, serviceFee, totalPrice };
}
