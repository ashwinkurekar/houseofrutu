/**
 * CENTRAL BRAND & STOREFRONT CONFIGURATION
 * Update brand identity, WhatsApp customer support number, contact email,
 * shipping thresholds, policy placeholders, and studio address in this single file.
 */
export const siteConfig = {
  brandName: 'HOUSE OF RUTU',
  brandShortName: 'HR',
  tagline: 'Timeless through every season.',
  positioning: 'Modern workwear with a traditional soul.',
  meaning: 'Rutu (ऋतु) means season.',
  launchDate: '1 March 2027',
  productionUrl: 'https://houseofrutu.in',
  description:
    'HOUSE OF RUTU — Timeless through every season. Modern workwear with a traditional soul: block-printed cotton clothes for the workplace and beyond.',
  currency: {
    code: 'INR',
    symbol: '₹',
  },
  whatsapp: {
    countryCode: '91',
    numberLocal: '7028532178',
    numberInternational: '917028532178',
    displayNumber: '+91 7028532178',
    baseUrl: 'https://wa.me/917028532178',
    defaultGreeting:
      'Hello HOUSE OF RUTU support team, I have a question about sizing, fabric, or an existing website order.',
  },
  contact: {
    supportEmail: 'hello@houseofrutu.in',
    pressEmail: 'hello@houseofrutu.in',
    phoneDisplay: '+91 7028532178',
    businessHours: 'Monday to Saturday, 10 AM – 6 PM IST',
    closedDays: 'Sunday: Closed',
    responseWindow: 'Support replies within 2 working days',
  },
  grievanceOfficer: {
    name: 'Rutuja Kurekar',
    designation: 'Owner',
    email: 'hello@houseofrutu.in',
    whatsapp: '+91 7028532178',
    acknowledgementTimeline: 'Within 48 hours',
  },
  shipping: {
    freeShippingThreshold: 999,
    standardShippingFee: 49,
    codFee: 49,
    refusedPrepaidCancellationFee: 49,
    estimatedDispatchDays: '1–3 working days',
    estimatedDeliveryDays: '3–7 working days after dispatch',
    maxDeliveryAttempts: 3,
  },
  policies: {
    lastUpdated: '19 December 2026',
    regularReturnWindowDays: 7,
    damageReportWindowHours: 48,
    supportResponseWorkingDays: 2,
    inspectionWorkingDays: 3,
    refundProcessingWorkingDays: '5–7 working days',
  },
  paymentReadiness: {
    razorpayIntegrated: false,
    codCheckoutEnabled: false,
  },
  packaging: {
    bagAndTissue: 'Ivory or velvet purple shopping bags paired with warm ivory tissue paper.',
    sealEmblem: 'Velvet purple seal sticker finished with an antique-gold emblem.',
    shipperAndNote:
      'Protective, correctly sized e-commerce shipper containing an ivory thank-you card with velvet purple typography and antique-gold accent.',
  },
  copyrightText: '© 2026 HOUSE OF RUTU. All Rights Reserved.',
} as const;

export function formatINR(amount: number): string {
  return `${siteConfig.currency.symbol}${amount.toLocaleString('en-IN')}`;
}
