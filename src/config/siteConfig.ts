/**
 * CENTRAL BRAND & STOREFRONT CONFIGURATION
 * Update brand identity, WhatsApp customer support number, contact email,
 * shipping thresholds, policy placeholders, and studio address in this single file.
 */
export const siteConfig = {
  brandName: 'HOUSE OF RUTU',
  brandShortName: 'HR',
  tagline: 'The Art of Modern Indian Dressing',
  productionUrl: 'https://house-of-rutu.vercel.app',
  description:
    'HOUSE OF RUTU — The Art of Modern Indian Dressing. Contemporary Indian womenswear spanning Farshi Suits, Workwear Sarees, Cotton Sarees, Kurtis / Fusion, tailored dresses, and everyday essentials.',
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
    supportEmail: 'support@houseofrutu.example',
    pressEmail: 'atelier@houseofrutu.example',
    phoneDisplay: '+91 7028532178',
    businessHours: 'Monday to Saturday, 10:30 AM – 6:30 PM IST (Editable)',
    responseWindow: 'Replies within 24–48 business hours',
    studioAddressLine1: '[Editable Studio / Registered Business Address Line 1]',
    studioAddressLine2: '[City, State, PIN Code, India — Owner to Update]',
  },
  shipping: {
    freeShippingThreshold: 2499,
    standardShippingFee: 149,
    estimatedDispatchDays: '[Dispatch window — Owner to Confirm]',
    estimatedDeliveryDays: '[Estimated courier timeline — Owner to Confirm]',
  },
  policies: {
    legalEntityPlaceholder: '[Registered Business / Legal Entity Name — Owner to Update]',
    jurisdictionPlaceholder: '[City, State, India — Owner to Update]',
    returnWindowPlaceholder: '[Return / Exchange window in days — Owner to Confirm]',
    refundTimelinePlaceholder: '[Refund processing days — Owner to Confirm]',
    cancellationWindowPlaceholder: '[Cancellation cutoff before dispatch — Owner to Confirm]',
  },
  packaging: {
    bagAndTissue: 'Ivory or deep purple shopping bags paired with warm ivory tissue paper.',
    sealEmblem: 'Deep purple seal sticker finished with an antique-gold emblem.',
    shipperAndNote:
      'Protective, correctly sized e-commerce shipper containing an ivory thank-you card with deep purple typography and antique-gold accent.',
  },
  social: {
    instagramLabel: '@houseofrutu',
  },
  copyrightText: '© 2026 HOUSE OF RUTU. All Rights Reserved.',
  legalNotice:
    'Editable policy template — clearly marked bracketed placeholders must be reviewed and finalized by the HOUSE OF RUTU store owner prior to commercial launch.',
} as const;

export function formatINR(amount: number): string {
  return `${siteConfig.currency.symbol}${amount.toLocaleString('en-IN')}`;
}
