import React, { useState } from 'react';
import { ChevronDown, Mail, MessageCircle, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageMeta } from '@/src/components/PageMeta';
import { formatINR, siteConfig } from '@/src/config/siteConfig';
import { buildSupportWhatsAppUrl } from '@/src/services/whatsappService';

const FAQ_ITEMS = [
  {
    q: `How do I place an order on ${siteConfig.brandName}?`,
    a: 'Add your chosen pieces to your shopping bag, sign in to your HOUSE OF RUTU account, select or add a delivery address during checkout, and complete payment using the payment method displayed as available at checkout. Live online payment gateway processing is being connected prior to full store launch.',
  },
  {
    q: 'Can I place orders over WhatsApp?',
    a: `No — all orders must be placed directly through ${siteConfig.productionUrl} so inventory, order records, and policy timelines stay accurate. WhatsApp (${siteConfig.whatsapp.displayNumber}) is strictly for customer support, sizing guidance, and enquiries about existing orders.`,
  },
  {
    q: 'How long does shipping take across India, and what are the fees?',
    a: `In-stock orders are normally processed within ${siteConfig.shipping.estimatedDispatchDays}. Estimated delivery is ${siteConfig.shipping.estimatedDeliveryDays} via our courier partner (not a guaranteed date). Standard shipping is free on orders of ${formatINR(siteConfig.shipping.freeShippingThreshold)} or more, and ${formatINR(siteConfig.shipping.standardShippingFee)} below ${formatINR(siteConfig.shipping.freeShippingThreshold)}. When Cash on Delivery (COD) is available at checkout, a separate ${formatINR(siteConfig.shipping.codFee)} COD fee applies per order (for example, an order below ${formatINR(siteConfig.shipping.freeShippingThreshold)} with COD has ${formatINR(siteConfig.shipping.standardShippingFee)} shipping + ${formatINR(siteConfig.shipping.codFee)} COD = ${formatINR(siteConfig.shipping.standardShippingFee + siteConfig.shipping.codFee)} combined).`,
  },
  {
    q: 'What if I am between two sizes?',
    a: `Our silhouettes are designed for comfortable drape and movement. If you are between sizes, we recommend choosing the larger size. Review our Size Guide or message our support team on WhatsApp (${siteConfig.whatsapp.displayNumber}) for garment-specific guidance.`,
  },
  {
    q: 'Can I return or exchange an item?',
    a: `Regular-priced items may be requested for return within ${siteConfig.policies.regularReturnWindowDays} days of delivery if unused, unwashed, unaltered, and with original tags, labels, and packaging intact (with free return pickup). Sale or offer items are not eligible for normal returns, though one free size exchange per order is permitted subject to stock availability. Damaged, defective, or incorrect items must be reported within ${siteConfig.policies.damageReportWindowHours} hours of delivery with photo/video evidence. Statutory consumer rights remain unaffected.`,
  },
  {
    q: 'How do I cancel an order, or submit a return / exchange / damage report?',
    a: 'Sign in to your account and open the My Orders section. Eligible cancellation, return, size exchange, and damaged/incorrect item requests are submitted directly from your order card, where you can also track request updates.',
  },
  {
    q: 'What happens if a prepaid order is refused at delivery?',
    a: `If a prepaid order is refused or remains undelivered after up to ${siteConfig.shipping.maxDeliveryAttempts} delivery attempts by our courier partner, a single total cancellation fee of ${formatINR(siteConfig.shipping.refusedPrepaidCancellationFee)} is deducted from the refund (shipping is not deducted separately on top of this fee). For refused or undelivered COD orders, the parcel is returned and no refund is applicable.`,
  },
];

export function FaqPage() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="bg-brand-ivory">
      <PageMeta
        title={`Frequently Asked Questions — ${siteConfig.brandName}`}
        description={`Answers about ordering, shipping, Cash on Delivery fees, returns, exchanges, cancellations, and sizing at ${siteConfig.brandName}.`}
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
              Reach our support team on WhatsApp ({siteConfig.whatsapp.displayNumber}), email{' '}
              <a
                href={`mailto:${siteConfig.contact.supportEmail}`}
                className="text-brand-purple underline underline-offset-4 hover:text-brand-charcoal font-medium break-all sm:break-normal"
              >
                {siteConfig.contact.supportEmail}
              </a>
              , or visit our{' '}
              <Link to="/contact-us" className="text-brand-purple underline underline-offset-4 font-medium">
                Contact Us
              </Link>{' '}
              page. Hours: {siteConfig.contact.businessHours} ({siteConfig.contact.closedDays}).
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
            <h3 className="font-editorial text-lg font-semibold text-brand-purple">1. Bust</h3>
            <p className="text-xs text-brand-charcoal/80 mt-1 leading-relaxed">
              Measure horizontally across the fullest part of your chest with arms relaxed at your sides.
            </p>
          </div>
          <div>
            <h3 className="font-editorial text-lg font-semibold text-brand-purple">2. Waist</h3>
            <p className="text-xs text-brand-charcoal/80 mt-1 leading-relaxed">
              Measure around the narrowest part of your natural waistline, keeping the tape comfortable.
            </p>
          </div>
          <div>
            <h3 className="font-editorial text-lg font-semibold text-brand-purple">3. Hip</h3>
            <p className="text-xs text-brand-charcoal/80 mt-1 leading-relaxed">
              Stand with feet together and measure around the fullest part of your hips.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

interface PolicySection {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
}

const RELATED_POLICY_LINKS = [
  { label: 'Privacy Policy', to: '/privacy-policy' },
  { label: 'Terms & Conditions', to: '/terms-and-conditions' },
  { label: 'Returns & Refund Policy', to: '/returns-and-refund-policy' },
  { label: 'Cancellation Policy', to: '/cancellation-policy' },
  { label: 'Shipping Policy', to: '/shipping-policy' },
  { label: 'Contact Us', to: '/contact-us' },
];

function PolicyLayout({
  title,
  subtitle,
  currentPath,
  sections,
  showSummaryBanner,
}: {
  title: string;
  subtitle: string;
  currentPath: string;
  sections: PolicySection[];
  showSummaryBanner?: React.ReactNode;
}) {
  return (
    <div className="bg-brand-ivory">
      <PageMeta title={`${title} — ${siteConfig.brandName}`} description={subtitle} />

      <section className="bg-brand-stone border-b border-brand-gold/30">
        <div className="max-w-[960px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
          <p className="text-[11px] uppercase tracking-[0.18em] text-brand-purple font-medium">
            Store Policies · {siteConfig.brandName}
          </p>
          <h1 className="font-editorial text-3xl sm:text-5xl font-medium text-brand-charcoal mt-2">
            {title}
          </h1>
          <p className="text-sm text-brand-charcoal/80 mt-3 max-w-2xl leading-relaxed">
            {subtitle}
          </p>
          <p className="text-xs text-brand-charcoal/65 mt-4 font-medium">
            Last updated: {siteConfig.policies.lastUpdated} · Website:{' '}
            <a
              href={siteConfig.productionUrl}
              className="text-brand-purple underline underline-offset-4 hover:text-brand-charcoal"
            >
              houseofrutu.in
            </a>
          </p>
        </div>
      </section>

      <div className="max-w-[960px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-8">
        {/* Related policy quick navigation */}
        <nav
          aria-label="Store policies navigation"
          className="flex flex-wrap gap-2 pb-4 border-b border-brand-stone"
        >
          {RELATED_POLICY_LINKS.map((link) => {
            const active = link.to === currentPath;
            return (
              <Link
                key={link.to}
                to={link.to}
                className={`px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.1em] rounded-full border transition-colors ${
                  active
                    ? 'bg-brand-purple text-brand-ivory border-brand-purple'
                    : 'bg-brand-stone/60 text-brand-charcoal border-brand-gold/30 hover:border-brand-purple hover:text-brand-purple'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {showSummaryBanner}

        <div className="space-y-8">
          {sections.map((sec) => (
            <section
              key={sec.heading}
              className="bg-brand-stone/35 border border-brand-gold/25 rounded-[22px] p-5 sm:p-6 space-y-3"
            >
              <h2 className="font-editorial text-xl sm:text-2xl font-medium text-brand-purple">
                {sec.heading}
              </h2>
              {sec.paragraphs?.map((para, idx) => (
                <p
                  key={idx}
                  className="text-sm text-brand-charcoal/85 leading-relaxed"
                >
                  {para}
                </p>
              ))}
              {sec.bullets && sec.bullets.length > 0 && (
                <ul className="space-y-2 pl-5 list-disc text-sm text-brand-charcoal/85 leading-relaxed">
                  {sec.bullets.map((b, idx) => (
                    <li key={idx}>{b}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>

        {/* Grievance Officer & Support Box */}
        <section className="bg-brand-purple text-brand-ivory rounded-[24px] p-6 sm:p-7 border border-brand-gold/40 space-y-4">
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-brand-gold shrink-0 mt-0.5" />
            <div>
              <h2 className="font-editorial text-2xl font-medium text-brand-ivory">
                Customer Support &amp; Grievance Redressal
              </h2>
              <p className="text-xs text-brand-ivory/80 mt-1 leading-relaxed">
                For questions, complaints, or privacy requests relating to {siteConfig.brandName}, please contact us directly.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm pt-2 border-t border-brand-gold/25">
            <div className="space-y-1">
              <p className="text-[11px] uppercase tracking-[0.14em] text-brand-gold font-semibold">
                Grievance Officer
              </p>
              <p className="font-medium text-brand-ivory">{siteConfig.grievanceOfficer.name}</p>
              <p className="text-brand-ivory/80">
                Designation: {siteConfig.grievanceOfficer.designation}
              </p>
              <p className="text-brand-ivory/80">
                Complaint acknowledgement: {siteConfig.grievanceOfficer.acknowledgementTimeline}
              </p>
            </div>
            <div className="space-y-1.5">
              <p className="text-[11px] uppercase tracking-[0.14em] text-brand-gold font-semibold">
                Support Contact &amp; Hours
              </p>
              <p className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-brand-gold shrink-0" />
                <a
                  href={`mailto:${siteConfig.contact.supportEmail}`}
                  className="underline underline-offset-4 hover:text-brand-gold break-all"
                >
                  {siteConfig.contact.supportEmail}
                </a>
              </p>
              <p className="flex items-center gap-2">
                <MessageCircle className="w-3.5 h-3.5 text-brand-gold shrink-0" />
                <a
                  href={buildSupportWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline underline-offset-4 hover:text-brand-gold"
                >
                  WhatsApp: {siteConfig.whatsapp.displayNumber}
                </a>
              </p>
              <p className="text-brand-ivory/80">{siteConfig.contact.businessHours}</p>
              <p className="text-brand-ivory/80">{siteConfig.contact.closedDays}</p>
            </div>
          </div>

          <div className="pt-2 flex flex-wrap gap-3">
            <Link
              to="/contact-us"
              className="px-5 py-2.5 bg-brand-gold text-brand-purple text-xs font-semibold uppercase tracking-[0.12em] rounded-full hover:bg-brand-ivory transition-colors"
            >
              Contact Us
            </Link>
            <Link
              to="/account"
              className="px-5 py-2.5 border border-brand-gold/70 text-brand-ivory text-xs font-semibold uppercase tracking-[0.12em] rounded-full hover:bg-brand-ivory hover:text-brand-purple transition-colors"
            >
              Go to My Orders
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}

export function PrivacyPolicyPage() {
  return (
    <PolicyLayout
      title="Privacy Policy"
      subtitle={`How ${siteConfig.brandName} collects, uses, stores, protects, and shares personal information when you visit houseofrutu.in or interact with our services.`}
      currentPath="/privacy-policy"
      sections={[
        {
          heading: '01. About This Policy & Website',
          paragraphs: [
            `This Privacy Policy explains how ${siteConfig.brandName} (accessible at ${siteConfig.productionUrl}) handles personal information submitted by visitors and customers in India. By using our website, creating an account, placing an order, or contacting customer support, you acknowledge the practices described here.`,
            'If we update our business registration details, payment partners, or website technologies in the future, this Privacy Policy will be revised and the "Last updated" date above will reflect those changes.',
          ],
        },
        {
          heading: '02. Information We Collect',
          bullets: [
            'Account & Profile Details: Name, email address, and phone number you provide when registering or updating your account.',
            'Delivery & Order Details: Recipient name, phone number, delivery address, city, state, PIN code, order notes, items ordered, sizes, prices, and order history.',
            'Customer Service & Order Requests: Messages submitted through our Contact Us form, cancellation/return/exchange requests, optional order numbers, descriptions, and any photo or video evidence you upload when reporting damaged, defective, or incorrect items.',
            'Marketing Preferences: Your explicit opt-in choice if you choose to subscribe to promotional updates.',
            'Payment Verification References: Transaction identifiers, payment statuses, and refund reference details associated with orders (we do not collect or store card numbers, CVVs, or UPI PINs).',
            'Technical & Session Information: Essential browser storage/session information required to keep you signed in, preserve your shopping bag and wishlist, and protect the website against abuse.',
          ],
        },
        {
          heading: '03. How We Use Your Information',
          bullets: [
            'To create and manage your customer account and saved addresses.',
            'To process, verify, pack, ship, and deliver orders placed on our website.',
            'To handle customer support enquiries, cancellations, returns, size exchanges, damaged/incorrect item reports, and refunds.',
            'To maintain security, prevent fraud or misuse, and enforce our store policies.',
            'To comply with applicable Indian legal, accounting, or consumer-protection obligations.',
            'To send promotional offers or updates only when you have explicitly opted in to marketing communications.',
          ],
        },
        {
          heading: '04. Payment Privacy',
          paragraphs: [
            'Online payment gateway processing (such as UPI, card, or net banking checkout) will be handled through a secure third-party payment partner once enabled prior to live launch. Sensitive payment credentials such as card numbers, CVV codes, banking passwords, or UPI PINs are never stored on HOUSE OF RUTU servers.',
            'Where Cash on Delivery (COD) refunds require bank transfer or UPI details, those details are collected strictly for completing the verified refund.',
          ],
        },
        {
          heading: '05. Cookies & Browser Storage',
          paragraphs: [
            `${siteConfig.brandName} uses only essential cookies and browser storage necessary for core storefront functionality—such as keeping your session signed in, preserving your shopping bag and wishlist, and remembering basic interface preferences (for example, whether you closed the welcome offer popup).`,
            'We do not currently run third-party advertising trackers or behavioral analytics pixels on this website. Should any optional analytics or marketing tools be introduced in the future, this policy will be updated beforehand.',
          ],
        },
        {
          heading: '06. How Information May Be Shared',
          paragraphs: [
            'We do not sell your personal information. We share limited necessary information only with trusted service categories required to operate the store:',
          ],
          bullets: [
            'Hosting, database, and private file-storage providers that securely store account, order, enquiry, and customer-uploaded evidence records.',
            'Our courier partner and logistics handlers to pick up, ship, deliver, and manage returns/exchanges for your orders (name, phone number, delivery address, and order reference).',
            'Payment processing partners (once enabled) to securely process online payments and refunds.',
            'Authorized store administrators strictly to fulfill orders, verify returns/exchanges, and respond to support enquiries.',
            'Government or legal authorities when disclosure is required by applicable law.',
          ],
        },
        {
          heading: '07. Data Protection, Retention & Evidence Privacy',
          paragraphs: [
            'Customer accounts, orders, contact enquiries, and uploaded return/damage photos or videos are restricted through role-based access controls so customers can access only their own records and only authorized administrators can manage support requests. Photos and videos uploaded as evidence are stored privately and are never published publicly.',
            'We retain order, enquiry, and communication records only for as long as needed to fulfill orders, handle after-sales requests, resolve disputes, or meet applicable legal requirements.',
          ],
        },
        {
          heading: '08. Marketing Consent & Opt-Out',
          paragraphs: [
            'Marketing communications are completely separate from account registration. During account signup, any promotional consent checkbox is optional and left unchecked by default—we never automatically subscribe customers to marketing messages.',
            `You may withdraw marketing consent at any time by emailing ${siteConfig.contact.supportEmail} or messaging us on WhatsApp at ${siteConfig.whatsapp.displayNumber}. Transactional messages related to orders, cancellations, returns, or refunds will still be sent as needed to service your order.`,
          ],
        },
        {
          heading: '09. Your Privacy Rights',
          bullets: [
            'You can review and update your profile details and saved addresses directly inside your account page.',
            `You can request correction of inaccurate information, deletion of account data (subject to legal or active-order retention requirements), or clarification on how your data is used by contacting ${siteConfig.contact.supportEmail}.`,
            'You may raise privacy concerns directly with our Grievance Officer listed below.',
          ],
        },
        {
          heading: '10. Children & Under-18 Users',
          paragraphs: [
            `${siteConfig.brandName} is intended for general audiences and adults purchasing apparel online. We do not knowingly collect personal information from individuals under the age of 18 without the involvement and consent of a parent or legal guardian. If you believe a minor has submitted personal details without consent, please contact ${siteConfig.contact.supportEmail} so we can remove the information.`,
          ],
        },
        {
          heading: '11. Grievance Officer',
          paragraphs: [
            `Grievance Officer: ${siteConfig.grievanceOfficer.name} (${siteConfig.grievanceOfficer.designation}). Email: ${siteConfig.contact.supportEmail}. WhatsApp: ${siteConfig.whatsapp.displayNumber}. All complaints are acknowledged ${siteConfig.grievanceOfficer.acknowledgementTimeline.toLowerCase()}.`,
          ],
        },
      ]}
    />
  );
}

export function TermsPolicyPage() {
  return (
    <PolicyLayout
      title="Terms & Conditions"
      subtitle={`Terms governing access to houseofrutu.in, product listings, ordering, payments, shipping, returns, and customer conduct at ${siteConfig.brandName}.`}
      currentPath="/terms-and-conditions"
      sections={[
        {
          heading: '01. Acceptance of Terms',
          paragraphs: [
            `By visiting ${siteConfig.productionUrl}, creating an account, or placing an order with ${siteConfig.brandName}, you agree to be bound by these Terms & Conditions along with our Privacy Policy, Shipping Policy, Returns & Refund Policy, and Cancellation Policy. If you do not agree with any part of these terms, please refrain from using the website.`,
          ],
        },
        {
          heading: '02. Eligibility',
          paragraphs: [
            'You must be legally capable of entering into a binding contract under Indian law to place an order. Orders for individuals under 18 years of age must be placed by a parent or legal guardian.',
          ],
        },
        {
          heading: '03. Customer Accounts & Security',
          paragraphs: [
            'You are responsible for maintaining the confidentiality of your account login credentials and for ensuring that contact, address, and sizing details provided are accurate. Please notify us promptly if you suspect unauthorized access to your account.',
          ],
        },
        {
          heading: '04. Product Information & Colour Variations',
          paragraphs: [
            'We aim to display garment photographs, fabrics, fits, and sizing details as accurately as possible. However, natural weaves, artisanal finishes, and dye batches may show subtle variations, and colours can appear slightly different across screens and lighting conditions.',
          ],
        },
        {
          heading: '05. Pricing & Currency',
          paragraphs: [
            'All prices displayed on the website are in Indian Rupees (INR) and are subject to change without prior notice prior to order confirmation. Any applicable shipping or Cash on Delivery (COD) fees are shown separately before order submission.',
          ],
        },
        {
          heading: '06. Orders & Acceptance',
          paragraphs: [
            'All orders must be placed directly through our website checkout—orders are not accepted over WhatsApp. Submission of an order request does not guarantee acceptance; orders are subject to stock availability, successful payment verification (for prepaid orders), and serviceability by our courier partner. We reserve the right to cancel an order in case of pricing errors, stock shortages, or suspected misuse, with a full refund issued for any amount already paid.',
          ],
        },
        {
          heading: '07. Payments & Readiness Notice',
          paragraphs: [
            'Prepaid online payment gateway integration (such as UPI, card, or net banking) is planned to be connected before full live store launch. Only payment methods explicitly enabled and displayed on the checkout page may be used to complete an order.',
          ],
        },
        {
          heading: '08. Shipping & Delivery',
          paragraphs: [
            `Orders are shipped across serviceable locations in India via our courier partner. Standard shipping is free on orders of ${formatINR(siteConfig.shipping.freeShippingThreshold)} or more, and ${formatINR(siteConfig.shipping.standardShippingFee)} below ${formatINR(siteConfig.shipping.freeShippingThreshold)}. When COD is offered at checkout, a separate ${formatINR(siteConfig.shipping.codFee)} COD fee applies per order. Please read our Shipping Policy for processing windows, delivery estimates, and delivery attempt rules.`,
          ],
        },
        {
          heading: '09. Cancellations & Refused Deliveries',
          paragraphs: [
            `Orders may be cancelled through My Orders only before dispatch. If a prepaid order is refused at delivery or remains undelivered after up to ${siteConfig.shipping.maxDeliveryAttempts} delivery attempts, a single total cancellation fee of ${formatINR(siteConfig.shipping.refusedPrepaidCancellationFee)} applies (shipping is not deducted separately on top of this fee). For refused or undelivered COD orders, no refund applies. Full details are set out in our Cancellation Policy.`,
          ],
        },
        {
          heading: '10. Returns, Exchanges & Damaged Items',
          paragraphs: [
            `Regular-priced items may be returned within ${siteConfig.policies.regularReturnWindowDays} days of delivery subject to condition checks. Sale/offer items are not eligible for normal returns, except for one free size exchange per order subject to stock availability. Damaged, defective, or incorrect items must be reported within ${siteConfig.policies.damageReportWindowHours} hours of delivery with photo/video evidence. Statutory consumer rights remain unaffected. Review our Returns & Refund Policy for complete rules.`,
          ],
        },
        {
          heading: '11. Promotional Offers & Welcome Discount',
          paragraphs: [
            'Promotional offers, seasonal discounts, and any welcome offer displayed on the website are subject to stated eligibility rules, validity periods, and stock availability. Offers cannot be exchanged for cash or combined arbitrarily unless expressly permitted.',
          ],
        },
        {
          heading: '12. Permitted Use & Prohibited Conduct',
          bullets: [
            'You may not misuse the website, submit false orders or fraudulent return/damage claims, attempt unauthorized access to any account or system, or scrape website content.',
            'Abusive, threatening, or unlawful conduct toward customer support staff may result in account restriction or refusal of future orders.',
          ],
        },
        {
          heading: '13. Intellectual Property',
          paragraphs: [
            `All brand elements, logos, product imagery, layouts, copy, and design assets published on ${siteConfig.productionUrl} belong to ${siteConfig.brandName} or are used with permission. You may not copy, reproduce, redistribute, or use them for commercial purposes without written authorization.`,
          ],
        },
        {
          heading: '14. Third-Party Services & External Links',
          paragraphs: [
            'Our website may link to external services such as WhatsApp for customer support or third-party payment and courier tools. We are not responsible for the independent terms, privacy practices, or availability of third-party services.',
          ],
        },
        {
          heading: '15. Service Availability & Accuracy',
          paragraphs: [
            'We strive to keep the website reliable and accurate, though temporary downtime, maintenance, or typographical errors may occur. We reserve the right to update product details, policies, or features when needed.',
          ],
        },
        {
          heading: '16. Limitation of Liability',
          paragraphs: [
            `To the fullest extent permitted by applicable law, ${siteConfig.brandName} is not liable for indirect, incidental, or consequential damages arising from use of the website, delivery delays caused by external courier conditions or unforeseen events, or unauthorized access beyond our reasonable control. Nothing in these terms limits statutory consumer rights available under applicable Indian consumer protection law.`,
          ],
        },
        {
          heading: '17. Force Majeure',
          paragraphs: [
            'We are not responsible for delays or failure to fulfill obligations caused by events beyond our reasonable control, including extreme weather, natural disasters, strikes, transport disruptions, regulatory restrictions, or network outages.',
          ],
        },
        {
          heading: '18. Governing Law & Disputes',
          paragraphs: [
            'These Terms & Conditions are governed by the laws of India. We encourage customers to contact our support team or Grievance Officer first so we can work toward a fair and timely resolution.',
          ],
        },
        {
          heading: '19. Changes to These Terms',
          paragraphs: [
            'We may revise these Terms & Conditions periodically to reflect operational, legal, or policy updates. Updated terms apply upon publication on this page.',
          ],
        },
        {
          heading: '20. Contact & Grievance Officer',
          paragraphs: [
            `For questions regarding these terms, email ${siteConfig.contact.supportEmail} or contact WhatsApp ${siteConfig.whatsapp.displayNumber} (${siteConfig.contact.businessHours}; ${siteConfig.contact.closedDays}). Grievance Officer: ${siteConfig.grievanceOfficer.name} (${siteConfig.grievanceOfficer.designation}), complaint acknowledgement ${siteConfig.grievanceOfficer.acknowledgementTimeline.toLowerCase()}.`,
          ],
        },
      ]}
    />
  );
}

export function ReturnPolicyPage() {
  return (
    <PolicyLayout
      title="Returns & Refund Policy"
      subtitle={`Clear rules for regular returns, sale-item restrictions, one free size exchange per order, damaged/incorrect item reports, pickup, inspection, and refunds at ${siteConfig.brandName}.`}
      currentPath="/returns-and-refund-policy"
      showSummaryBanner={
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="p-4 bg-brand-stone border border-brand-gold/35 rounded-[18px]">
            <p className="text-[11px] uppercase tracking-[0.14em] text-brand-purple font-semibold">
              Regular Returns
            </p>
            <p className="font-editorial text-xl text-brand-charcoal mt-1">
              {siteConfig.policies.regularReturnWindowDays} Days of Delivery
            </p>
            <p className="text-xs text-brand-charcoal/75 mt-1">
              Free return pickup for unused items with tags intact.
            </p>
          </div>
          <div className="p-4 bg-brand-stone border border-brand-gold/35 rounded-[18px]">
            <p className="text-[11px] uppercase tracking-[0.14em] text-brand-purple font-semibold">
              Sale / Offer Items
            </p>
            <p className="font-editorial text-xl text-brand-charcoal mt-1">
              1 Free Size Exchange
            </p>
            <p className="text-xs text-brand-charcoal/75 mt-1">
              No normal returns on sale items; subject to stock.
            </p>
          </div>
          <div className="p-4 bg-brand-stone border border-brand-gold/35 rounded-[18px]">
            <p className="text-[11px] uppercase tracking-[0.14em] text-brand-purple font-semibold">
              Damaged / Incorrect
            </p>
            <p className="font-editorial text-xl text-brand-charcoal mt-1">
              Report Within {siteConfig.policies.damageReportWindowHours} Hours
            </p>
            <p className="text-xs text-brand-charcoal/75 mt-1">
              Photo/video evidence + description required.
            </p>
          </div>
        </div>
      }
      sections={[
        {
          heading: '01. Regular-Priced Item Returns (7 Days)',
          paragraphs: [
            `Regular-priced items delivered by ${siteConfig.brandName} are eligible for a return request within ${siteConfig.policies.regularReturnWindowDays} calendar days of delivery, submitted through the My Orders section of your account.`,
            'To pass quality inspection, returned items must meet all of the following conditions:',
          ],
          bullets: [
            'Unused, unworn, unwashed, and unaltered condition.',
            'Free from perfumes, stains, makeup marks, or damage.',
            'All original tags, labels, seals, and packaging intact.',
            'Free return pickup is arranged for approved regular returns.',
          ],
        },
        {
          heading: '02. Sale / Offer Items — Non-Returnable (1 Free Size Exchange)',
          paragraphs: [
            'Items purchased on sale, markdown, or promotional offer are not eligible for normal change-of-mind returns or refunds. However, sale/offer items are eligible for one free size exchange per order, subject to replacement size stock availability.',
            'Important: This restriction applies strictly to normal change-of-mind returns. Your statutory consumer rights for damaged, defective, or incorrect items remain completely unaffected.',
          ],
        },
        {
          heading: '03. Free Size Exchanges (1 Per Order)',
          bullets: [
            'Each order (whether regular-priced or containing sale/offer items) is eligible for one (1) free size exchange, subject to stock availability of the requested size.',
            'Return pickup and replacement delivery for an approved size exchange are covered at no extra charge.',
            'Repeated free size exchanges on the same order are not permitted.',
            'If the requested replacement size is out of stock, our support team will inform you so you can decide next steps under applicable policy rules.',
          ],
        },
        {
          heading: '04. Damaged, Defective, or Incorrect Items (48 Hours)',
          paragraphs: [
            `If your order arrives damaged, defective, tampered with, or containing an incorrect item, please report it within ${siteConfig.policies.damageReportWindowHours} hours of delivery through My Orders using the "Report Damaged / Incorrect" option.`,
            'Damaged/defective/incorrect reports are handled separately from normal change-of-mind returns and apply even if the item was purchased on sale. To help us verify and resolve your report quickly, please include a clear description and upload photo or video evidence showing the issue and packaging/tags.',
          ],
        },
        {
          heading: '05. How to Submit a Request',
          bullets: [
            'Sign in to your account and open My Orders.',
            'Select the eligible action on your order card: Request Return, Request Size Exchange, or Report Damaged / Incorrect.',
            'Provide the requested reason, replacement size (for exchanges), description, and photo/video evidence where needed.',
            'Track status updates directly inside your My Orders request timeline.',
          ],
        },
        {
          heading: '06. Support, Inspection & Refund Timelines',
          bullets: [
            `Support review response: within ${siteConfig.policies.supportResponseWorkingDays} working days of receiving your request.`,
            `Quality inspection: within ${siteConfig.policies.inspectionWorkingDays} working days after the returned parcel reaches us.`,
            `Refund processing: initiated within ${siteConfig.policies.refundProcessingWorkingDays} after inspection approval (or after cancellation approval where applicable).`,
            'Bank & payment-provider settlement time: once we initiate a refund and provide the reference number, your bank, UPI app, or card issuer may take additional working days to reflect the amount in your account. That external settlement window is outside our direct control.',
          ],
        },
        {
          heading: '07. Refund Methods & Charge Rules',
          bullets: [
            'Prepaid Orders: Approved refunds are credited back to the original payment method.',
            'Cash on Delivery (COD) Orders: Approved refunds are issued via bank transfer or UPI to verified details provided by the customer.',
            'Change-of-Mind Returns & Size Requests: Original shipping fees and COD charges are non-refundable.',
            'Damaged, Defective, or Incorrect Items: Where verified, eligible shipping and COD charges are refunded as required by policy and applicable law.',
            'Orders Refused at Delivery: Handled under our Cancellation Policy (a single total ₹49 cancellation fee applies to refused/undelivered prepaid orders; no refund applies to refused/undelivered COD orders).',
          ],
        },
      ]}
    />
  );
}

export function CancellationPolicyPage() {
  return (
    <PolicyLayout
      title="Cancellation Policy"
      subtitle={`Rules for cancelling orders before dispatch and how refused or undelivered parcels are handled at ${siteConfig.brandName}.`}
      currentPath="/cancellation-policy"
      sections={[
        {
          heading: '01. Cancelling Before Dispatch',
          paragraphs: [
            'You may request to cancel an order through the My Orders section of your account only before the order has been dispatched (handed over to our courier partner).',
            'If your order has already been marked as dispatched or shipped, normal cancellation is no longer available. Once delivered, eligible regular-priced items may be requested for return under our Returns & Refund Policy.',
          ],
        },
        {
          heading: '02. How to Cancel Your Order',
          bullets: [
            'Sign in to your account and open My Orders.',
            'If the order has not yet been dispatched, select "Cancel Order", choose a reason, and confirm the cancellation request.',
            'Our team reviews cancellation requests promptly during business hours (Monday to Saturday, 10 AM – 6 PM IST). If a parcel is dispatched before a request can be stopped, we will update you in My Orders.',
          ],
        },
        {
          heading: '03. Refused or Undelivered Prepaid Orders (Single Total ₹49 Fee)',
          paragraphs: [
            `If a prepaid order is refused by the recipient at delivery or remains undelivered after up to ${siteConfig.shipping.maxDeliveryAttempts} delivery attempts by our courier partner and is returned to origin, a single total cancellation fee of ${formatINR(siteConfig.shipping.refusedPrepaidCancellationFee)} will be deducted from the refund.`,
            `Important: Shipping is not deducted separately on top of this fee. The total deduction for a refused or undelivered prepaid order is strictly ${formatINR(siteConfig.shipping.refusedPrepaidCancellationFee)} once per order—it will never be double-deducted.`,
          ],
        },
        {
          heading: '04. Refused or Undelivered COD Orders',
          paragraphs: [
            `If a Cash on Delivery (COD) order is refused at delivery or remains undelivered after up to ${siteConfig.shipping.maxDeliveryAttempts} delivery attempts, the parcel is returned to us and no refund is applicable since no online payment was collected.`,
          ],
        },
        {
          heading: '05. Refunds for Approved Cancellations',
          bullets: [
            `For eligible pre-dispatch cancellations where online payment was captured, refunds are initiated to the original payment method within ${siteConfig.policies.refundProcessingWorkingDays} of approval.`,
            'Additional settlement time taken by your bank, UPI app, or card issuer is separate from our processing timeline.',
          ],
        },
        {
          heading: '06. Cancellations by HOUSE OF RUTU',
          paragraphs: [
            'In the rare event that an item becomes unavailable during final quality inspection, fails quality checks, or cannot be shipped to a non-serviceable PIN code, we will notify you and issue a full refund for any prepaid amount paid.',
          ],
        },
      ]}
    />
  );
}

export function ShippingPolicyPage() {
  return (
    <PolicyLayout
      title="Shipping Policy"
      subtitle={`Pan-India delivery timelines, shipping and Cash on Delivery (COD) fee breakdown, delivery attempts, and transit-issue rules at ${siteConfig.brandName}.`}
      currentPath="/shipping-policy"
      showSummaryBanner={
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="p-4 bg-brand-stone border border-brand-gold/35 rounded-[18px]">
            <p className="text-[11px] uppercase tracking-[0.14em] text-brand-purple font-semibold">
              Free Shipping
            </p>
            <p className="font-editorial text-xl text-brand-charcoal mt-1">
              {formatINR(siteConfig.shipping.freeShippingThreshold)} &amp; Above
            </p>
            <p className="text-xs text-brand-charcoal/75 mt-1">
              {formatINR(siteConfig.shipping.standardShippingFee)} shipping below{' '}
              {formatINR(siteConfig.shipping.freeShippingThreshold)}.
            </p>
          </div>
          <div className="p-4 bg-brand-stone border border-brand-gold/35 rounded-[18px]">
            <p className="text-[11px] uppercase tracking-[0.14em] text-brand-purple font-semibold">
              COD Fee (Separate)
            </p>
            <p className="font-editorial text-xl text-brand-charcoal mt-1">
              {formatINR(siteConfig.shipping.codFee)} Per Order
            </p>
            <p className="text-xs text-brand-charcoal/75 mt-1">
              Displayed separately from shipping when COD is enabled.
            </p>
          </div>
          <div className="p-4 bg-brand-stone border border-brand-gold/35 rounded-[18px]">
            <p className="text-[11px] uppercase tracking-[0.14em] text-brand-purple font-semibold">
              Delivery Estimate
            </p>
            <p className="font-editorial text-xl text-brand-charcoal mt-1">
              3–7 Working Days
            </p>
            <p className="text-xs text-brand-charcoal/75 mt-1">
              After dispatch ({siteConfig.shipping.estimatedDispatchDays} processing).
            </p>
          </div>
        </div>
      }
      sections={[
        {
          heading: '01. Delivery Coverage',
          paragraphs: [
            `We ship across serviceable PIN codes in India through our courier partner. Serviceability may vary by location; if a PIN code cannot be serviced, our team will contact you promptly.`,
          ],
        },
        {
          heading: '02. Shipping & Cash on Delivery (COD) Charges',
          bullets: [
            `Orders of ${formatINR(siteConfig.shipping.freeShippingThreshold)} or more: Free standard shipping.`,
            `Orders below ${formatINR(siteConfig.shipping.freeShippingThreshold)}: Standard shipping fee of ${formatINR(siteConfig.shipping.standardShippingFee)}.`,
            `Cash on Delivery (COD) fee: ${formatINR(siteConfig.shipping.codFee)} per order, always displayed separately from the shipping fee (when COD is enabled at checkout).`,
            `Example: An order below ${formatINR(siteConfig.shipping.freeShippingThreshold)} paid via COD carries ${formatINR(siteConfig.shipping.standardShippingFee)} shipping + ${formatINR(siteConfig.shipping.codFee)} COD fee = ${formatINR(siteConfig.shipping.standardShippingFee + siteConfig.shipping.codFee)} combined charges.`,
          ],
        },
        {
          heading: '03. Processing & Estimated Delivery Timelines',
          bullets: [
            `Order processing / dispatch preparation: ${siteConfig.shipping.estimatedDispatchDays} (Monday to Saturday, excluding Sundays and public holidays).`,
            `Estimated delivery after dispatch: ${siteConfig.shipping.estimatedDeliveryDays}.`,
            'Delivery timelines are estimates only and are not guaranteed dates. Transit times may occasionally be extended by weather, regional restrictions, festivals, or courier operational delays.',
          ],
        },
        {
          heading: '04. Order Tracking',
          paragraphs: [
            'Once your order is dispatched, courier details and tracking numbers (when available) are updated directly inside your My Orders page. Please sign in to check the latest recorded status.',
          ],
        },
        {
          heading: '05. Delivery Attempts & Undelivered Orders',
          paragraphs: [
            `Our courier partner normally makes up to ${siteConfig.shipping.maxDeliveryAttempts} delivery attempts at the address provided during checkout. Please ensure your phone number and complete address (including landmark and PIN code) are accurate.`,
            `If an order is refused or remains undelivered after ${siteConfig.shipping.maxDeliveryAttempts} attempts and returns to origin: for prepaid orders, a single total cancellation fee of ${formatINR(siteConfig.shipping.refusedPrepaidCancellationFee)} applies (shipping is not deducted separately on top); for COD orders, no refund applies. See our Cancellation Policy for details.`,
          ],
        },
        {
          heading: '06. Damaged or Tampered Packages',
          paragraphs: [
            `Please inspect the outer parcel upon delivery. If a package arrives damaged, opened, tampered with, or contains an incorrect item, submit a "Report Damaged / Incorrect" request inside My Orders within ${siteConfig.policies.damageReportWindowHours} hours of delivery with clear photo or video evidence and a description of the issue.`,
          ],
        },
      ]}
    />
  );
}
