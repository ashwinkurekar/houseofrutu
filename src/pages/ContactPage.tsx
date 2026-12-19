import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Mail,
  MessageCircle,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageMeta } from '@/src/components/PageMeta';
import { siteConfig } from '@/src/config/siteConfig';
import { submitContactInquiry } from '@/src/services/orderRequestService';
import { buildSupportWhatsAppUrl } from '@/src/services/whatsappService';

export function ContactPage() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [orderNumber, setOrderNumber] = useState('');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState(''); // Honeypot spam trap
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (fullName.trim().length < 2) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (message.trim().length < 10) {
      setErrorMsg('Please enter a message of at least 10 characters.');
      return;
    }

    setSubmitting(true);
    const result = await submitContactInquiry({
      fullName: fullName.trim(),
      email: email.trim(),
      phone: phone.trim() || undefined,
      orderNumber: orderNumber.trim() || undefined,
      message: message.trim(),
      website,
    });
    setSubmitting(false);

    if (!result.ok) {
      setErrorMsg(
        result.error ||
          `Unable to save your enquiry right now. Please email ${siteConfig.contact.supportEmail} or message WhatsApp ${siteConfig.whatsapp.displayNumber}.`
      );
      return;
    }

    setSuccessMsg(
      'Thank you — your enquiry has been saved for our support team. We normally respond within 2 working days during support hours. (No automated confirmation email has been sent.)'
    );
    setFullName('');
    setEmail('');
    setPhone('');
    setOrderNumber('');
    setMessage('');
  };

  return (
    <div className="bg-brand-ivory">
      <PageMeta
        title={`Contact Us — ${siteConfig.brandName}`}
        description={`Reach ${siteConfig.brandName} customer support via email, WhatsApp, or our enquiry form. Support hours: ${siteConfig.contact.businessHours}.`}
      />

      <section className="bg-brand-stone border-b border-brand-gold/30">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <p className="text-[11px] uppercase tracking-[0.18em] text-brand-purple font-medium">
            Client Support · {siteConfig.brandName}
          </p>
          <h1 className="font-editorial text-3xl sm:text-5xl font-medium text-brand-charcoal mt-2">
            Contact Us
          </h1>
          <p className="text-sm text-brand-charcoal/80 mt-3 max-w-2xl leading-relaxed">
            Reach out for sizing advice, product enquiries, or help with an existing website order. For cancellations, returns, size exchanges, or damaged/incorrect item reports, please submit a request directly inside{' '}
            <Link
              to="/account"
              className="text-brand-purple font-semibold underline underline-offset-4 hover:text-brand-charcoal"
            >
              My Orders
            </Link>
            .
          </p>
        </div>
      </section>

      <div className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-14 grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left: Verified Contact Channels & Grievance Officer */}
        <div className="lg:col-span-5 space-y-6">
          <div className="p-6 bg-brand-stone border border-brand-gold/40 rounded-[24px] space-y-5">
            <h2 className="font-editorial text-2xl font-medium text-brand-charcoal">
              Support Channels
            </h2>

            <div className="flex items-start gap-3">
              <Mail className="w-4 h-4 text-brand-purple mt-1 shrink-0" />
              <div className="min-w-0">
                <p className="text-xs uppercase tracking-wider text-brand-charcoal/65 font-semibold">
                  Email Support
                </p>
                <a
                  href={`mailto:${siteConfig.contact.supportEmail}`}
                  className="text-sm font-medium text-brand-purple underline underline-offset-4 hover:text-brand-charcoal break-all"
                >
                  {siteConfig.contact.supportEmail}
                </a>
                <p className="text-xs text-brand-charcoal/70 mt-0.5">
                  {siteConfig.contact.responseWindow}.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <MessageCircle className="w-4 h-4 text-brand-purple mt-1 shrink-0" />
              <div>
                <p className="text-xs uppercase tracking-wider text-brand-charcoal/65 font-semibold">
                  WhatsApp Support
                </p>
                <a
                  href={buildSupportWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm font-medium text-brand-purple underline underline-offset-4 hover:text-brand-charcoal"
                >
                  {siteConfig.whatsapp.displayNumber}
                </a>
                <p className="text-xs text-brand-charcoal/70 mt-0.5">
                  For sizing, fabric, and order assistance. Orders are placed strictly on houseofrutu.in.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Clock className="w-4 h-4 text-brand-purple mt-1 shrink-0" />
              <div>
                <p className="text-xs uppercase tracking-wider text-brand-charcoal/65 font-semibold">
                  Support Hours
                </p>
                <p className="text-sm font-medium text-brand-charcoal">
                  {siteConfig.contact.businessHours}
                </p>
                <p className="text-xs text-brand-charcoal/70 mt-0.5">
                  {siteConfig.contact.closedDays}
                </p>
              </div>
            </div>
          </div>

          <div className="p-6 bg-brand-purple text-brand-ivory border border-brand-gold/40 rounded-[24px] space-y-3">
            <div className="flex items-center gap-2 text-brand-gold">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <p className="text-xs font-semibold uppercase tracking-[0.14em]">
                Grievance Officer
              </p>
            </div>
            <div className="text-sm space-y-1">
              <p className="font-semibold text-brand-ivory">
                {siteConfig.grievanceOfficer.name}
              </p>
              <p className="text-brand-ivory/80 text-xs">
                Designation: {siteConfig.grievanceOfficer.designation}
              </p>
              <p className="text-brand-ivory/80 text-xs">
                Email:{' '}
                <a
                  href={`mailto:${siteConfig.grievanceOfficer.email}`}
                  className="underline underline-offset-4 hover:text-brand-gold"
                >
                  {siteConfig.grievanceOfficer.email}
                </a>
              </p>
              <p className="text-brand-ivory/80 text-xs">
                Complaint acknowledgement: {siteConfig.grievanceOfficer.acknowledgementTimeline}
              </p>
            </div>
          </div>
        </div>

        {/* Right: Real Contact Enquiry Form */}
        <div className="lg:col-span-7">
          <div className="p-6 sm:p-8 bg-brand-stone/50 border border-brand-gold/35 rounded-[24px]">
            <h2 className="font-editorial text-2xl sm:text-3xl font-medium text-brand-charcoal">
              Send an Enquiry
            </h2>
            <p className="text-xs text-brand-charcoal/75 mt-1.5 leading-relaxed">
              Fields marked with * are required. Enquiries submitted here are saved privately for our support team to review.
            </p>

            {successMsg && (
              <div
                role="status"
                className="mt-5 p-4 bg-emerald-50 border border-emerald-200 rounded-[18px] flex items-start gap-2.5 text-xs text-emerald-900 leading-relaxed"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-700" />
                <span>{successMsg}</span>
              </div>
            )}

            {errorMsg && (
              <div
                role="alert"
                className="mt-5 p-4 bg-red-50 border border-red-200 rounded-[18px] flex items-start gap-2.5 text-xs text-red-900 leading-relaxed"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-700" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
              {/* Hidden honeypot field to deter automated spam bots */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="contact-website">Website</label>
                <input
                  id="contact-website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="contact-full-name"
                    className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-brand-charcoal/80 mb-1.5"
                  >
                    Full Name *
                  </label>
                  <input
                    id="contact-full-name"
                    type="text"
                    required
                    maxLength={120}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Your full name"
                    className="w-full h-11 px-4 bg-brand-ivory border border-brand-gold/40 rounded-full text-sm text-brand-charcoal placeholder:text-brand-charcoal/45 focus:outline-none focus:border-brand-purple"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-brand-charcoal/80 mb-1.5"
                  >
                    Email Address *
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    maxLength={160}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full h-11 px-4 bg-brand-ivory border border-brand-gold/40 rounded-full text-sm text-brand-charcoal placeholder:text-brand-charcoal/45 focus:outline-none focus:border-brand-purple"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="contact-phone"
                    className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-brand-charcoal/80 mb-1.5"
                  >
                    Phone (Optional)
                  </label>
                  <input
                    id="contact-phone"
                    type="tel"
                    maxLength={25}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 ..."
                    className="w-full h-11 px-4 bg-brand-ivory border border-brand-gold/40 rounded-full text-sm text-brand-charcoal placeholder:text-brand-charcoal/45 focus:outline-none focus:border-brand-purple"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-order-number"
                    className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-brand-charcoal/80 mb-1.5"
                  >
                    Order Number (Optional)
                  </label>
                  <input
                    id="contact-order-number"
                    type="text"
                    maxLength={40}
                    value={orderNumber}
                    onChange={(e) => setOrderNumber(e.target.value)}
                    placeholder="e.g. HR-2026-123456"
                    className="w-full h-11 px-4 bg-brand-ivory border border-brand-gold/40 rounded-full text-sm text-brand-charcoal placeholder:text-brand-charcoal/45 focus:outline-none focus:border-brand-purple"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-brand-charcoal/80 mb-1.5"
                >
                  Message *
                </label>
                <textarea
                  id="contact-message"
                  required
                  rows={5}
                  maxLength={3000}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="How can we help you?"
                  className="w-full px-4 py-3 bg-brand-ivory border border-brand-gold/40 rounded-[20px] text-sm text-brand-charcoal placeholder:text-brand-charcoal/45 focus:outline-none focus:border-brand-purple resize-y"
                />
              </div>

              <p className="text-xs text-brand-charcoal/75 leading-relaxed">
                We use the information you provide to respond to your enquiry. Please read our{' '}
                <Link
                  to="/privacy-policy"
                  className="text-brand-purple font-semibold underline underline-offset-4 hover:text-brand-charcoal"
                >
                  Privacy Policy
                </Link>
                .
              </p>

              <button
                type="submit"
                disabled={submitting}
                className="min-h-[46px] px-7 py-3 bg-brand-purple text-brand-ivory text-xs font-semibold uppercase tracking-[0.14em] rounded-full inline-flex items-center justify-center gap-2 hover:bg-brand-purple-hover disabled:opacity-60 transition-colors cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                {submitting ? 'Submitting...' : 'Send Enquiry'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
