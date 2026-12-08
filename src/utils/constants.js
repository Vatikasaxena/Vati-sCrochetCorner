export const BRAND = {
  name: "Vati's Crochet Corner",
  tagline: 'Handmade With Love, Crafted With Care.',
  phone: '9310917731',
  whatsappNumber: import.meta.env.VITE_WHATSAPP_NUMBER || '919310917731',
  email: 'saxenavati@gmail.com',
  social: {
    youtube: 'https://youtube.com/@glamour_grind27?si=XInKNRpY9C2XR4uW',
    facebook: 'https://www.facebook.com/share/19u4G4rmYz/',
    instagram: 'https://www.instagram.com/glamour_grind2707?gwpx=MWExZjRwYW52aHprMw==',
  },
  defaultWhatsappMessage:
    "Hi! I am interested in ordering from Vati's Crochet Corner. Please share more details.",
};

export const API_BASE = String(import.meta.env.VITE_API_BASE_URL || '')
  .trim()
  .replace(/\/+$/, '');

export function formatINR(amount) {
  const num = Number(amount || 0);
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: num % 1 === 0 ? 0 : 2,
  }).format(num);
}

export function calculateShippingCharge(subtotalAfterDiscount, config) {
  if (subtotalAfterDiscount <= 0) return 0;
  const mode = config?.shippingMode || 'free';
  if (mode === 'free') return 0;

  const threshold = Number(config?.freeDeliveryThresholdInr ?? 0);
  if (threshold > 0 && subtotalAfterDiscount >= threshold) return 0;

  if (mode === 'percentage') {
    const pct = Math.max(0, Number(config?.shippingPercentage ?? 10));
    return Number(((subtotalAfterDiscount * pct) / 100).toFixed(2));
  }

  return Number(config?.defaultDeliveryChargeInr ?? 0);
}

export function resolveImageUrl(url) {
  if (!url) return null;
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) {
    return url;
  }
  return `${API_BASE}${url}`;
}

export function buildWhatsAppLink(
  message = BRAND.defaultWhatsappMessage,
  phoneNumber = BRAND.whatsappNumber
) {
  const cleanPhone = String(phoneNumber || BRAND.whatsappNumber).replace(/[^\d]/g, '');
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
}

export function buildProductWhatsAppMessage({
  name,
  priceInr,
  color,
  quantity,
  productUrl,
  customNote,
}) {
  const lines = [
    "Hi Vati's Crochet Corner! I would like to enquire/order:",
    `• Product: ${name}`,
    `• Price: ${formatINR(priceInr)}`,
    `• Selected Colour: ${color || 'Standard'}`,
    `• Quantity: ${quantity || 1}`,
  ];
  if (customNote?.trim()) {
    lines.push(`• Customisation Request: ${customNote.trim()}`);
  }
  if (productUrl) {
    lines.push(`• Product Link: ${productUrl}`);
  }
  lines.push('Please share availability and next steps!');
  return lines.join('\n');
}

export function buildCartWhatsAppMessage({
  items,
  subtotal,
  deliveryCharge,
  discount = 0,
  total,
  customer,
  orderNumber,
}) {
  const lines = [
    `Hi Vati's Crochet Corner! Order Reference: ${orderNumber || 'Cart Inquiry'}`,
    '',
    ...items.map(
      (item, idx) =>
        `${idx + 1}. ${item.name} (${item.selected_color || 'Default'}) × ${item.quantity} = ${formatINR(
          item.price_inr * item.quantity
        )}${item.custom_note ? ` [Note: ${item.custom_note}]` : ''}`
    ),
    '',
    `Subtotal: ${formatINR(subtotal)}`,
    `Shipping: ${deliveryCharge === 0 ? 'FREE' : formatINR(deliveryCharge)}`,
  ];

  if (Number(discount) > 0) {
    lines.push(`Discount: -${formatINR(discount)}`);
  }

  lines.push(`Total Amount: ${formatINR(total)}`);

  if (customer?.customer_name) {
    lines.push(
      '',
      'Delivery Details:',
      `Name: ${customer.customer_name}`,
      `Phone: ${customer.customer_phone}`,
      `Address: ${customer.shipping_address}, ${customer.city}, ${customer.state} - ${customer.pincode}`
    );
  }
  return lines.join('\n');
}
