import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageMeta } from '@/src/components/PageMeta';
import { formatINR, siteConfig } from '@/src/config/siteConfig';
import { buildSupportWhatsAppUrl } from '@/src/services/whatsappService';

const FAQ_ITEMS = [
  {
    q: `How do I place an order on ${siteConfig.brandName}?`,
    a: 'Add your favourite pieces to your shopping cart, sign in to your HOUSE OF RUTU account, choose or add a delivery address on the checkout page, and complete payment securely through our online payment gateway.',
  },
  {
    q: 'Can I place orders over WhatsApp?',
    a: `No — all orders are placed and paid directly through our website checkout so your inventory and order history stay accurate. WhatsApp (${siteConfig.whatsapp.displayNumber}) is available strictly for customer support, sizing guidance, and product enquiries.`,
  },
  {
    q: 'How long does shipping take across India?',
    a: `In-stock garments are typically dispatched within ${siteConfig.shipping.estimatedDispatchDays} and delivered in ${siteConfig.shipping.estimatedDeliveryDays}. Orders of ${formatINR(siteConfig.shipping.freeShippingThreshold)} or above qualify for complimentary standard shipping.`,
  },
  {
    q: 'What if I am between two sizes?',
    a: `Our silhouettes are cut for comfortable movement in natural cotton and linen. If you prefer a more relaxed drape—especially in straight kurtis or tailored trousers—we recommend sizing up. You can also check our Size Guide or message our support team on WhatsApp (${siteConfig.whatsapp.displayNumber}) for garment-specific measurements.`,
  },
  {
    q: 'Can I exchange a garment for another size or request a refund?',
    a: `Unworn garments with original tags intact are eligible under our Returns & Refund Policy (${siteConfig.policies.returnWindowPlaceholder}). Review full details on our Returns & Refund Policy page.`,
  },
  {
    q: 'Where can I track my order status?',
    a: 'Sign in to your My Account page at any time to view your order history, payment verification status, and shipping tracking details.',
  },
];

export function FaqPage() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="bg-brand-ivory">
      <PageMeta
        title={`Frequently Asked Questions — ${siteConfig.brandName}`}
        description={`Answers to common questions about website checkout, payments, sizing, shipping, and exchanges at ${siteConfig.brandName}.`}
      />

      <section className="bg-brand-stone border-b border-brand-gold/30">
        <div className="max-w-[1000px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <p className="text-[11px] uppercase tracking-[0.18em] text-brand-purple font-medium">
            Client Care · {siteConfig.brandName}
          </p>
          <h1 className="font-editorial text-3xl sm:text-5xl font-medium text-brand-charcoal mt-2">
            Frequently Asked Questions
          </h1>
        </div>
      </section>

      <div className="max-w-[1000px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="divide-y divide-brand-stone border-y border-brand-stone">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={item.q}>
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full py-5 flex items-center justify-between gap-4 text-left"
                >
                  <span className="text-base font-medium text-brand-charcoal">{item.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-brand-purple shrink-0 transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="pb-5 text-sm text-brand-charcoal/80 leading-relaxed max-w-3xl">
                    {item.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-10 p-5 sm:p-6 bg-brand-stone border border-brand-gold/40 rounded-[24px] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-brand-charcoal">Still need assistance?</p>
            <p className="text-xs text-brand-charcoal/75 mt-0.5 leading-relaxed">
              Chat with our styling &amp; customer support desk on WhatsApp ({siteConfig.whatsapp.displayNumber}) or email{' '}
              <a
                href={`mailto:${siteConfig.contact.supportEmail}`}
                className="text-brand-purple underline underline-offset-4 hover:text-brand-charcoal font-medium break-all sm:break-normal"
              >
                {siteConfig.contact.supportEmail}
              </a>
              .
            </p>
          </div>
          <a
            href={buildSupportWhatsAppUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto min-h-[42px] inline-flex items-center justify-center px-6 py-3 bg-brand-purple text-brand-ivory text-xs font-semibold uppercase tracking-[0.12em] rounded-full whitespace-nowrap shrink-0 hover:bg-brand-purple-hover transition-colors"
          >
            Chat on WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}

export function SizeGuidePage() {
  return (
    <div className="bg-brand-ivory">
      <PageMeta
        title={`Size Guide — ${siteConfig.brandName}`}
        description={`Body measurement charts and fit notes for kurtis, dresses, tops, and bottoms at ${siteConfig.brandName}.`}
      />

      <section className="bg-brand-stone border-b border-brand-gold/30">
        <div className="max-w-[1100px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <p className="text-[11px] uppercase tracking-[0.18em] text-brand-purple font-medium">
            Fit &amp; Measurements · {siteConfig.brandName}
          </p>
          <h1 className="font-editorial text-3xl sm:text-5xl font-medium text-brand-charcoal mt-2">
            Size &amp; Fit Guide
          </h1>
          <p className="text-sm text-brand-charcoal/80 mt-3 max-w-2xl">
            Measurements below represent body measurements in inches. Natural cotton and linen weaves do not stretch—if you are between sizes, we recommend selecting the larger size.
          </p>
        </div>
      </section>

      <div className="max-w-[1100px] mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-12">
        <div>
          <h2 className="font-editorial text-2xl font-medium text-brand-charcoal mb-4">
            Kurtis, Dresses, Tops &amp; Co-ord Sets (Body Measurements in Inches)
          </h2>
          <div className="overflow-x-auto border border-brand-gold/40 rounded-[20px]">
            <table className="w-full text-left text-xs sm:text-sm tabular-nums">
              <thead className="bg-brand-stone border-b border-brand-gold/30 text-xs uppercase tracking-wider text-brand-purple">
                <tr>
                  <th className="py-3 px-3 sm:px-5">Size</th>
                  <th className="py-3 px-3 sm:px-5">Bust</th>
                  <th className="py-3 px-3 sm:px-5">Waist</th>
                  <th className="py-3 px-3 sm:px-5">Hip</th>
                  <th className="py-3 px-3 sm:px-5">Shoulder</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-stone">
                {[
                  ['XS', '32"', '26"', '35"', '13.5"'],
                  ['S', '34"', '28"', '37"', '14.0"'],
                  ['M', '36"', '30"', '39"', '14.5"'],
                  ['L', '38"', '32"', '41"', '15.0"'],
                  ['XL', '40"', '34"', '43"', '15.5"'],
                  ['XXL', '42"', '36"', '45"', '16.0"'],
                ].map(([sz, bust, waist, hip, sh]) => (
                  <tr key={sz}>
                    <td className="py-3 px-3 sm:px-5 font-semibold text-brand-purple">{sz}</td>
                    <td className="py-3 px-3 sm:px-5">{bust}</td>
                    <td className="py-3 px-3 sm:px-5">{waist}</td>
                    <td className="py-3 px-3 sm:px-5">{hip}</td>
                    <td className="py-3 px-3 sm:px-5">{sh}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div>
          <h2 className="font-editorial text-2xl font-medium text-brand-charcoal mb-4">
            Bottoms: Wide-Leg Trousers, Straight Pants &amp; Palazzos
          </h2>
          <div className="overflow-x-auto border border-brand-gold/40 rounded-[20px]">
            <table className="w-full text-left text-xs sm:text-sm tabular-nums">
              <thead className="bg-brand-stone border-b border-brand-gold/30 text-xs uppercase tracking-wider text-brand-purple">
                <tr>
                  <th className="py-3 px-3 sm:px-5">Size</th>
                  <th className="py-3 px-3 sm:px-5">Waist</th>
                  <th className="py-3 px-3 sm:px-5">Hip</th>
                  <th className="py-3 px-3 sm:px-5">Inseam (Approx.)</th>
                  <th className="py-3 px-3 sm:px-5">Outseam Length</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-stone">
                {[
                  ['XS', '26"', '35"', '27.5"', '38.5"'],
                  ['S', '28"', '37"', '27.5"', '39.0"'],
                  ['M', '30"', '39"', '28.0"', '39.5"'],
                  ['L', '32"', '41"', '28.0"', '40.0"'],
                  ['XL', '34"', '43"', '28.5"', '40.5"'],
                  ['XXL', '36"', '45"', '28.5"', '41.0"'],
                ].map(([sz, w, h, ins, out]) => (
                  <tr key={sz}>
                    <td className="py-3 px-3 sm:px-5 font-semibold text-brand-purple">{sz}</td>
                    <td className="py-3 px-3 sm:px-5">{w}</td>
                    <td className="py-3 px-3 sm:px-5">{h}</td>
                    <td className="py-3 px-3 sm:px-5">{ins}</td>
                    <td className="py-3 px-3 sm:px-5">{out}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-6 bg-brand-stone border border-brand-gold/40 rounded-[20px]">
          <div>
            <h3 className="text-sm font-semibold text-brand-purple">1. Bust</h3>
            <p className="text-xs text-brand-charcoal/80 mt-1 leading-relaxed">
              Measure horizontally across the fullest part of your chest with arms relaxed at your sides.
            </p>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-brand-purple">2. Waist</h3>
            <p className="text-xs text-brand-charcoal/80 mt-1 leading-relaxed">
              Measure around the narrowest part of your natural waistline, keeping the tape comfortable.
            </p>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-brand-purple">3. Hip</h3>
            <p className="text-xs text-brand-charcoal/80 mt-1 leading-relaxed">
              Stand with feet together and measure around the fullest part of your hips.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function PolicyLayout({
  title,
  subtitle,
  sections,
}: {
  title: string;
  subtitle: string;
  sections: Array<{ heading: string; body: string }>;
}) {
  return (
    <div className="bg-brand-ivory">
      <PageMeta title={`${title} — ${siteConfig.brandName}`} description={subtitle} />

      <section className="bg-brand-stone border-b border-brand-gold/30">
        <div className="max-w-[960px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <p className="text-[11px] uppercase tracking-[0.18em] text-brand-purple font-medium">
            Store Policies · {siteConfig.brandName}
          </p>
          <h1 className="font-editorial text-3xl sm:text-5xl font-medium text-brand-charcoal mt-2">
            {title}
          </h1>
          <p className="text-sm text-brand-charcoal/80 mt-3">{subtitle}</p>
        </div>
      </section>

      <div className="max-w-[960px] mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <div className="p-4 bg-brand-stone border border-brand-gold/40 rounded-[18px] text-xs text-brand-charcoal/80">
          <strong className="text-brand-purple">Draft Policy Notice:</strong> {siteConfig.legalNotice}
        </div>

        {sections.map((sec) => (
          <section key={sec.heading} className="space-y-2.5">
            <h2 className="font-editorial text-2xl font-medium text-brand-charcoal">
              {sec.heading}
            </h2>
            <p className="text-sm text-brand-charcoal/80 leading-relaxed">{sec.body}</p>
          </section>
        ))}

        <div className="pt-6 border-t border-brand-stone text-xs text-brand-charcoal/70 flex flex-wrap items-center gap-x-4 gap-y-2">
          <span>
            Questions? Contact{' '}
            <a
              href={`mailto:${siteConfig.contact.supportEmail}`}
              className="text-brand-purple underline underline-offset-4 hover:text-brand-charcoal font-medium break-all sm:break-normal"
            >
              {siteConfig.contact.supportEmail}
            </a>
          </span>
          <span aria-hidden="true">·</span>
          <Link to="/contact" className="underline text-brand-purple">
            Contact Support
          </Link>
        </div>
      </div>
    </div>
  );
}

export function ShippingPolicyPage() {
  return (
    <PolicyLayout
      title="Shipping Policy"
      subtitle={`Dispatch timelines, delivery coverage, and shipping charges for ${siteConfig.brandName}.`}
      sections={[
        {
          heading: '01. Order Confirmation & Dispatch',
          body: `All orders placed through our website checkout are confirmed upon successful online payment verification. Confirmed orders for in-stock garments are dispatched within ${siteConfig.shipping.estimatedDispatchDays}.`,
        },
        {
          heading: '02. Shipping Rates Across India',
          body: `Standard shipping is complimentary on orders of ${formatINR(siteConfig.shipping.freeShippingThreshold)} or more. For orders below ${formatINR(siteConfig.shipping.freeShippingThreshold)}, a flat standard shipping fee of ${formatINR(siteConfig.shipping.standardShippingFee)} applies.`,
        },
        {
          heading: '03. Estimated Delivery Timeline',
          body: `Once dispatched, orders typically arrive within ${siteConfig.shipping.estimatedDeliveryDays} depending on your PIN code and courier serviceability.`,
        },
        {
          heading: '04. Order Tracking & Assistance',
          body: `Live order status and courier tracking numbers appear inside your My Account Order History. For delivery help, reach our WhatsApp support desk at ${siteConfig.whatsapp.displayNumber}.`,
        },
      ]}
    />
  );
}

export function ReturnPolicyPage() {
  return (
    <PolicyLayout
      title="Returns & Refund Policy"
      subtitle={`Editable return, size exchange, and refund policy template for ${siteConfig.brandName}.`}
      sections={[
        {
          heading: '01. Eligibility Window',
          body: `Return or size-exchange requests are accepted within ${siteConfig.policies.returnWindowPlaceholder} for unworn, unwashed garments with all original tags, seals, and packaging intact.`,
        },
        {
          heading: '02. Non-Returnable Items',
          body: 'Custom-altered pieces, items marked final sale, and garments showing signs of wear, fragrance, or washing are not eligible for return or exchange.',
        },
        {
          heading: '03. Refund Processing',
          body: `Once a returned parcel passes studio quality inspection, approved refunds are initiated to the original payment method within ${siteConfig.policies.refundTimelinePlaceholder}.`,
        },
        {
          heading: '04. How to Request a Return or Exchange',
          body: `Message our customer support desk on WhatsApp at ${siteConfig.whatsapp.displayNumber} or email ${siteConfig.contact.supportEmail} with your website order number and reason for return or size exchange.`,
        },
        {
          heading: '05. Damaged or Incorrect Parcels',
          body: 'If you receive a defective or incorrect item, please share a clear photo with our support team promptly upon delivery so we can arrange a replacement.',
        },
      ]}
    />
  );
}

export function CancellationPolicyPage() {
  return (
    <PolicyLayout
      title="Cancellation Policy"
      subtitle={`Editable order cancellation and pre-dispatch refund terms for ${siteConfig.brandName}.`}
      sections={[
        {
          heading: '01. Pre-Dispatch Cancellations',
          body: `Orders may be cancelled prior to studio dispatch (${siteConfig.policies.cancellationWindowPlaceholder}). Once a parcel has been packed and handed over to the courier partner, cancellation is no longer available and standard return terms apply after delivery.`,
        },
        {
          heading: '02. How to Request a Cancellation',
          body: `Contact our client care desk immediately with your order number on WhatsApp (${siteConfig.whatsapp.displayNumber}) or email ${siteConfig.contact.supportEmail} with the subject "Cancel Order #[Order Number]".`,
        },
        {
          heading: '03. Refunds for Cancelled Orders',
          body: `For eligible pre-dispatch cancellations where online payment was captured, refunds are processed back to the original payment method within ${siteConfig.policies.refundTimelinePlaceholder}.`,
        },
        {
          heading: '04. Studio-Initiated Cancellations',
          body: 'In the rare event an item becomes unavailable during final quality inspection, we will notify you promptly and issue a full refund or offer an alternative piece.',
        },
      ]}
    />
  );
}

export function PrivacyPolicyPage() {
  return (
    <PolicyLayout
      title="Privacy Policy"
      subtitle={`How ${siteConfig.brandName} handles personal contact details, addresses, and payment verification data.`}
      sections={[
        {
          heading: '01. Data Controller & Entity Details',
          body: `This Privacy Policy governs website orders and account records managed by ${siteConfig.policies.legalEntityPlaceholder}, operating from ${siteConfig.contact.studioAddressLine1}, ${siteConfig.contact.studioAddressLine2}.`,
        },
        {
          heading: '02. Account & Profile Storage',
          body: 'Customer accounts, saved delivery addresses, cart items, and order records are secured using Supabase Authentication and Row Level Security so only you (and authorized store administrators for fulfillment) can view your data.',
        },
        {
          heading: '03. Payment Security',
          body: 'Online payments are processed through Razorpay. We never store your card, UPI, or banking credentials on our servers—only verified transaction IDs and payment statuses are recorded.',
        },
        {
          heading: '04. Purpose of Information',
          body: 'Contact and shipping details shared during checkout are used strictly to verify payment, dispatch your order, and provide customer support.',
        },
      ]}
    />
  );
}

export function TermsPolicyPage() {
  return (
    <PolicyLayout
      title="Terms & Conditions"
      subtitle={`Storefront usage terms, online checkout terms, and pricing disclaimers for ${siteConfig.brandName}.`}
      sections={[
        {
          heading: '01. Acceptance of Terms',
          body: `By accessing and browsing ${siteConfig.brandName} (operated by ${siteConfig.policies.legalEntityPlaceholder}), you agree to these editable terms of use. Jurisdiction placeholder: ${siteConfig.policies.jurisdictionPlaceholder}.`,
        },
        {
          heading: '02. Website Orders & Payment Verification',
          body: 'All orders must be placed through the website checkout and are confirmed only after server-side payment verification completes successfully.',
        },
        {
          heading: '03. Product Descriptions & Colour Accuracy',
          body: 'Woven textiles and dye lots may exhibit subtle batch variations. Device screen calibration can also slightly affect colour perception.',
        },
        {
          heading: '04. Pricing & Availability',
          body: 'All product prices are listed in Indian Rupees (INR). Prices and stock availability are subject to change without prior notice.',
        },
      ]}
    />
  );
}
