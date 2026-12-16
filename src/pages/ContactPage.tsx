import { useState } from 'react';
import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageMeta } from '@/src/components/PageMeta';
import { siteConfig } from '@/src/config/siteConfig';
import { buildSupportWhatsAppUrl } from '@/src/services/whatsappService';

export function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [mailtoHref, setMailtoHref] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!name.trim()) nextErrors.name = 'Please enter your name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!subject.trim()) nextErrors.subject = 'Please add a subject.';
    if (message.trim().length < 10) {
      nextErrors.message = 'Please enter a message of at least 10 characters.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setMailtoHref('');
      return;
    }

    const body = [
      `Name: ${name.trim()}`,
      `Email: ${email.trim()}`,
      '',
      message.trim(),
    ].join('\n');

    const href = `mailto:${siteConfig.contact.supportEmail}?subject=${encodeURIComponent(
      `[${siteConfig.brandName}] ${subject.trim()}`
    )}&body=${encodeURIComponent(body)}`;

    setMailtoHref(href);
  };

  return (
    <div className="bg-brand-ivory">
      <PageMeta
        title={`Contact Us — ${siteConfig.brandName}`}
        description={`Reach ${siteConfig.brandName} customer support via WhatsApp (${siteConfig.whatsapp.displayNumber}), email, or our client care form.`}
      />

      <section className="bg-brand-stone border-b border-brand-gold/30">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <p className="text-[11px] uppercase tracking-[0.18em] text-brand-purple font-medium">
            Client Concierge · {siteConfig.brandName}
          </p>
          <h1 className="font-editorial text-3xl sm:text-5xl font-medium text-brand-charcoal mt-2">
            Contact Us
          </h1>
          <p className="text-sm sm:text-base text-brand-charcoal/80 mt-3 max-w-2xl">
            Questions about sizing, custom sleeve notes, order availability, or exchanges? Our studio team responds personally via WhatsApp and email.
          </p>
        </div>
      </section>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-12">
        {/* Left: Direct Channels */}
        <div className="lg:col-span-5 space-y-6 min-w-0">
          <div className="p-5 sm:p-6 bg-brand-stone border border-brand-gold/40 rounded-[24px] space-y-5">
            <h2 className="font-editorial text-2xl font-medium text-brand-charcoal">
              Direct Channels
            </h2>

            <div className="space-y-4 text-sm text-brand-charcoal">
              <div className="flex items-start gap-3">
                <MessageCircle className="w-4 h-4 text-brand-purple shrink-0 mt-1" />
                <div className="min-w-0">
                  <p className="font-semibold text-brand-charcoal">WhatsApp Support &amp; Product Enquiries</p>
                  <p className="text-brand-charcoal/80 tabular-nums">{siteConfig.whatsapp.displayNumber}</p>
                  <a
                    href={buildSupportWhatsAppUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-flex items-center gap-2 px-5 py-2.5 bg-brand-purple text-brand-ivory text-xs font-medium rounded-full hover:bg-brand-purple-hover transition-colors"
                  >
                    <span>Message on WhatsApp</span>
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3 pt-3 border-t border-brand-charcoal/15">
                <Phone className="w-4 h-4 text-brand-purple shrink-0 mt-1" />
                <div className="min-w-0">
                  <p className="font-semibold text-brand-charcoal">Business Phone</p>
                  <p className="text-brand-charcoal/80 tabular-nums">{siteConfig.contact.phoneDisplay}</p>
                </div>
              </div>

              <div className="flex items-start gap-3 pt-3 border-t border-brand-charcoal/15">
                <Mail className="w-4 h-4 text-brand-purple shrink-0 mt-1" />
                <div className="min-w-0">
                  <p className="font-semibold text-brand-charcoal">Customer Support Email</p>
                  <a
                    href={`mailto:${siteConfig.contact.supportEmail}`}
                    className="text-brand-purple underline underline-offset-4 hover:text-brand-charcoal break-all sm:break-normal"
                  >
                    {siteConfig.contact.supportEmail}
                  </a>
                  <p className="text-xs text-brand-charcoal/65 mt-0.5">{siteConfig.contact.responseWindow}</p>
                </div>
              </div>

              <div className="flex items-start gap-3 pt-3 border-t border-brand-charcoal/15">
                <Clock className="w-4 h-4 text-brand-purple shrink-0 mt-1" />
                <div>
                  <p className="font-semibold text-brand-charcoal">Business Hours</p>
                  <p className="text-brand-charcoal/80">{siteConfig.contact.businessHours}</p>
                </div>
              </div>

              <div className="flex items-start gap-3 pt-3 border-t border-brand-charcoal/15">
                <MapPin className="w-4 h-4 text-brand-purple shrink-0 mt-1" />
                <div>
                  <p className="font-semibold text-brand-charcoal">Studio Address (Editable Sample)</p>
                  <p className="text-brand-charcoal/80">{siteConfig.contact.studioAddressLine1}</p>
                  <p className="text-brand-charcoal/80">{siteConfig.contact.studioAddressLine2}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="p-6 bg-brand-stone/50 border border-brand-gold/30 rounded-[20px] space-y-3">
            <h3 className="text-sm font-semibold text-brand-charcoal">Quick Answers</h3>
            <p className="text-xs text-brand-charcoal/80">
              Looking for dispatch timelines, size measurements, or exchange eligibility?
            </p>
            <div className="flex flex-wrap gap-3 text-xs font-medium">
              <Link to="/faq" className="underline underline-offset-4 text-brand-purple">
                Read FAQ
              </Link>
              <Link to="/size-guide" className="underline underline-offset-4 text-brand-purple">
                Size Guide
              </Link>
              <Link to="/return-policy" className="underline underline-offset-4 text-brand-purple">
                Return Policy
              </Link>
            </div>
          </div>
        </div>

        {/* Right: Validated Contact Form with Mailto Fallback */}
        <div className="lg:col-span-7 min-w-0">
          <div className="p-5 sm:p-10 border border-brand-gold/40 rounded-[24px] bg-brand-stone/35">
            <h2 className="font-editorial text-2xl sm:text-3xl font-medium text-brand-charcoal">
              Send an Inquiry
            </h2>
            <p className="text-xs text-brand-charcoal/70 mt-1.5">
              Frontend validation prepares a direct email draft for your mail client—no messages are transmitted to a backend server yet.
            </p>

            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-brand-purple mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="w-full min-h-[44px] px-4 py-2.5 bg-brand-ivory border border-brand-charcoal/20 rounded-[16px] focus:border-brand-purple text-sm focus:outline-none"
                  />
                  {errors.name && <p className="text-xs text-brand-purple mt-1">{errors.name}</p>}
                </div>

                <div>
                  <label className="block text-xs font-medium text-brand-purple mb-1">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full min-h-[44px] px-4 py-2.5 bg-brand-ivory border border-brand-charcoal/20 rounded-[16px] focus:border-brand-purple text-sm focus:outline-none"
                  />
                  {errors.email && <p className="text-xs text-brand-purple mt-1">{errors.email}</p>}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-brand-purple mb-1">
                  Subject *
                </label>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Sizing question, bulk order, exchange request..."
                  className="w-full min-h-[44px] px-4 py-2.5 bg-brand-ivory border border-brand-charcoal/20 rounded-[16px] focus:border-brand-purple text-sm focus:outline-none"
                />
                {errors.subject && <p className="text-xs text-brand-purple mt-1">{errors.subject}</p>}
              </div>

              <div>
                <label className="block text-xs font-medium text-brand-purple mb-1">
                  Message *
                </label>
                <textarea
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share your message or product SKU..."
                  className="w-full px-4 py-2.5 bg-brand-ivory border border-brand-charcoal/20 rounded-[16px] focus:border-brand-purple text-sm focus:outline-none"
                />
                {errors.message && <p className="text-xs text-brand-purple mt-1">{errors.message}</p>}
              </div>

              <button
                type="submit"
                className="w-full sm:w-auto min-h-[46px] px-7 py-3.5 bg-brand-purple text-brand-ivory text-xs font-semibold uppercase tracking-[0.14em] rounded-full hover:bg-brand-purple-hover transition-colors"
              >
                Prepare Email Draft
              </button>
            </form>

            {mailtoHref && (
              <div className="mt-6 p-4 bg-brand-stone border border-brand-gold rounded-[18px] space-y-2.5 text-xs text-brand-charcoal">
                <p className="font-semibold text-brand-purple">
                  Inquiry Validated — Ready to Send via Your Email App
                </p>
                <p>
                  Because this storefront is in its frontend-only phase, no server submission was made. Click below to open your email application pre-addressed to{' '}
                  <a
                    href={`mailto:${siteConfig.contact.supportEmail}`}
                    className="font-semibold text-brand-purple underline underline-offset-4 hover:text-brand-charcoal break-all sm:break-normal"
                  >
                    {siteConfig.contact.supportEmail}
                  </a>
                  , or message us faster on WhatsApp.
                </p>
                <div className="flex flex-wrap gap-3 pt-1">
                  <a
                    href={mailtoHref}
                    className="px-5 py-2.5 bg-brand-purple text-brand-ivory font-medium rounded-full hover:bg-brand-purple-hover transition-colors"
                  >
                    Open Email App
                  </a>
                  <a
                    href={buildSupportWhatsAppUrl(`Hello ${siteConfig.brandName}, regarding "${subject.trim()}": ${message.trim()}`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-5 py-2.5 border border-brand-purple text-brand-purple bg-brand-ivory font-medium rounded-full hover:bg-brand-purple hover:text-brand-ivory transition-colors"
                  >
                    Send on WhatsApp Instead
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
