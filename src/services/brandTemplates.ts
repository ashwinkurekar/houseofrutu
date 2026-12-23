import { formatINR, siteConfig } from '@/src/config/siteConfig';
import { OrderStatus } from '@/src/types/store';

export interface BrandOrderTemplateInput {
  orderNumber: string;
  customerName: string;
  totalAmount?: number;
  itemsSummary?: string;
  orderStatus: OrderStatus;
  courierName?: string;
  trackingNumber?: string;
}

export const ORDER_STATUS_MESSAGES: Record<
  OrderStatus,
  { label: string; headline: string; note: string }
> = {
  pending_payment: {
    label: 'Awaiting Payment Verification',
    headline: 'Your Order Is Awaiting Payment Confirmation',
    note: 'Once payment verification is completed, our studio will begin preparing your garments.',
  },
  confirmed: {
    label: 'Confirmed',
    headline: 'Your Order Is Confirmed',
    note: 'Thank you for choosing HOUSE OF RUTU. Our team has confirmed your payment and queued your pieces for quality checks and ivory-and-velvet-purple studio packing.',
  },
  packed: {
    label: 'Packed at Atelier',
    headline: 'Your Garments Are Thoughtfully Packed',
    note: 'Your pieces have been wrapped in warm ivory tissue paper, sealed with our velvet purple and antique-gold emblem, and prepared inside a protective shipper.',
  },
  shipped: {
    label: 'Shipped',
    headline: 'Your HOUSE OF RUTU Parcel Is On Its Way',
    note: 'Your parcel has left our studio. Use the courier tracking reference below to follow delivery progress.',
  },
  delivered: {
    label: 'Delivered',
    headline: 'Your Order Has Arrived',
    note: 'We hope your garments bring effortless grace to your wardrobe. Reach us on WhatsApp anytime for styling or care guidance.',
  },
  cancelled: {
    label: 'Cancelled',
    headline: 'Your Order Has Been Cancelled',
    note: 'If a payment was captured prior to cancellation, our support team will assist with your refund timeline as per our Cancellation & Refund Policy.',
  },
};

export function buildOrderConfirmationEmailText(input: BrandOrderTemplateInput): string {
  const amountLine =
    typeof input.totalAmount === 'number'
      ? `Order Total: ${formatINR(input.totalAmount)}\n`
      : '';
  const itemsLine = input.itemsSummary ? `Pieces Ordered: ${input.itemsSummary}\n` : '';

  return [
    `HOUSE OF RUTU — ${siteConfig.tagline}`,
    `Order Confirmation · #${input.orderNumber}`,
    '',
    `Dear ${input.customerName},`,
    '',
    'Thank you for placing your order with HOUSE OF RUTU.',
    'Your order has been received and recorded in your customer account.',
    '',
    `Order Number: ${input.orderNumber}`,
    amountLine ? amountLine.trimEnd() : null,
    itemsLine ? itemsLine.trimEnd() : null,
    '',
    'Studio Packing Care:',
    `Each garment is prepared in warm ivory tissue paper, sealed in our velvet-purple-and-gold studio presentation, and dispatched in a protective shipper with a thank-you note.`,
    '',
    `Track your order anytime in My Account: ${siteConfig.productionUrl}/account`,
    `Customer Support (WhatsApp): ${siteConfig.whatsapp.displayNumber}`,
    `Email: ${siteConfig.contact.supportEmail}`,
    '',
    'With warm regards,',
    'HOUSE OF RUTU',
    siteConfig.tagline,
  ]
    .filter((line): line is string => line !== null)
    .join('\n');
}

export function buildOrderConfirmationEmailHtml(input: BrandOrderTemplateInput): string {
  const amountRow =
    typeof input.totalAmount === 'number'
      ? `<tr><td style="padding:8px 0;color:#292321;opacity:0.75;font-size:13px;">Amount Paid</td><td style="padding:8px 0;text-align:right;font-weight:600;color:#292321;font-size:13px;">${formatINR(input.totalAmount)}</td></tr>`
      : '';

  return `<!doctype html>
<html lang="en">
<body style="margin:0;padding:24px;background-color:#EADBC2;font-family:Jost,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;color:#292321;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;background-color:#F3E6D0;border:1px solid #C9A24A;">
    <tr>
      <td style="background-color:#321A3D;padding:28px 32px;text-align:center;border-bottom:2px solid #C9A24A;">
        <p style="margin:0;color:#C9A24A;font-size:11px;letter-spacing:0.2em;text-transform:uppercase;">${siteConfig.tagline}</p>
        <h1 style="margin:8px 0 0;color:#F3E6D0;font-family:'Cormorant Garamond',Georgia,serif;font-size:28px;font-weight:500;letter-spacing:0.08em;">HOUSE OF RUTU</h1>
      </td>
    </tr>
    <tr>
      <td style="padding:32px;">
        <p style="margin:0 0 8px;color:#321A3D;font-size:11px;letter-spacing:0.16em;text-transform:uppercase;font-weight:600;">Order Confirmation</p>
        <h2 style="margin:0 0 16px;color:#292321;font-family:'Cormorant Garamond',Georgia,serif;font-size:26px;font-weight:500;">Thank You, ${input.customerName}</h2>
        <p style="margin:0 0 20px;color:#292321;font-size:14px;line-height:1.65;">
          Your order <strong>#${input.orderNumber}</strong> is confirmed and being prepared with care at HOUSE OF RUTU.
        </p>
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#EADBC2;border:1px solid #C9A24A;padding:16px 20px;margin-bottom:24px;">
          <tr>
            <td style="padding:8px 0;color:#292321;opacity:0.75;font-size:13px;">Order Number</td>
            <td style="padding:8px 0;text-align:right;font-weight:600;color:#321A3D;font-size:13px;">${input.orderNumber}</td>
          </tr>
          ${amountRow}
        </table>
        <p style="margin:0 0 20px;color:#292321;font-size:13px;line-height:1.6;">
          For sizing questions or order assistance, message our client care desk on WhatsApp at <strong>${siteConfig.whatsapp.displayNumber}</strong>.
        </p>
        <a href="${siteConfig.productionUrl}/account" style="display:inline-block;padding:12px 24px;background-color:#321A3D;color:#F3E6D0;text-decoration:none;font-size:12px;font-weight:600;letter-spacing:0.14em;text-transform:uppercase;border:1px solid #C9A24A;">View Order in My Account</a>
      </td>
    </tr>
    <tr>
      <td style="padding:20px 32px;background-color:#EADBC2;border-top:1px solid #C9A24A;font-size:11px;color:#292321;opacity:0.8;text-align:center;">
        ${siteConfig.brandName} · ${siteConfig.tagline} · ${siteConfig.contact.supportEmail}
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function buildShippingNotificationText(input: BrandOrderTemplateInput): string {
  const statusInfo = ORDER_STATUS_MESSAGES[input.orderStatus] ?? ORDER_STATUS_MESSAGES.shipped;
  const trackingLine = input.trackingNumber
    ? `Courier: ${input.courierName || 'Authorized Courier Partner'}\nTracking Number: ${input.trackingNumber}`
    : 'Tracking reference will be updated shortly inside My Account.';

  return [
    `HOUSE OF RUTU — ${siteConfig.tagline}`,
    `Order Update · #${input.orderNumber} (${statusInfo.label})`,
    '',
    `Dear ${input.customerName},`,
    '',
    statusInfo.headline,
    statusInfo.note,
    '',
    trackingLine,
    '',
    `View live status: ${siteConfig.productionUrl}/account`,
    `WhatsApp Care: ${siteConfig.whatsapp.displayNumber}`,
    '',
    'Warm regards,',
    'HOUSE OF RUTU',
  ].join('\n');
}
