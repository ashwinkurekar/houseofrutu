import { HelpCircle, MessageCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { siteConfig } from '@/src/config/siteConfig';
import { buildSupportWhatsAppUrl } from '@/src/services/whatsappService';

export function Footer() {
  return (
    <footer className="bg-brand-purple border-t-2 border-brand-gold/70 text-brand-ivory">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        {/* Top Brand Monogram & Editorial Identity */}
        <div className="pb-8 sm:pb-10 mb-8 sm:mb-10 border-b border-brand-gold/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <Link
              to="/"
              className="font-editorial text-2xl sm:text-3xl font-semibold tracking-[0.08em] text-brand-ivory uppercase"
            >
              {siteConfig.brandName}
            </Link>
            <p className="text-xs uppercase tracking-[0.18em] text-brand-gold mt-1">
              {siteConfig.tagline}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs text-brand-ivory/85">
            <span className="px-3.5 py-1.5 rounded-full border border-brand-gold/45 bg-brand-ivory/5 text-brand-gold font-medium tracking-wide">
              Instagram · {siteConfig.social.instagramLabel}
            </span>
            <a
              href={buildSupportWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-brand-gold text-brand-charcoal hover:bg-brand-ivory font-semibold transition-colors whitespace-nowrap"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>WhatsApp Concierge</span>
            </a>
          </div>
        </div>

        {/* 4-Column Support, Collections & Policy Architecture */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6 pb-10 sm:pb-12 border-b border-brand-gold/25">
          {/* Col 1: Order & Contact Support */}
          <div className="p-5 sm:p-6 rounded-[20px] bg-brand-ivory/[0.04] border border-brand-gold/25 space-y-6">
            <div>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-gold">
                    Order Support
                  </h3>
                  <p className="text-xs text-brand-ivory/85 mt-1.5 leading-relaxed">
                    {siteConfig.contact.businessHours}
                  </p>
                </div>
                <a
                  href={buildSupportWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-brand-ivory/10 border border-brand-gold/55 hover:bg-brand-gold hover:text-brand-charcoal text-xs font-medium text-brand-ivory transition-colors whitespace-nowrap shrink-0"
                >
                  <MessageCircle className="w-3.5 h-3.5 text-brand-gold" />
                  <span>Chat</span>
                </a>
              </div>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-gold">
                Contact Support
              </h3>
              <p className="text-xs text-brand-ivory/80 mt-1.5">{siteConfig.contact.responseWindow}</p>
              <a
                href={`mailto:${siteConfig.contact.supportEmail}`}
                className="inline-block max-w-full break-all sm:break-normal mt-2.5 px-4 py-2 rounded-full bg-brand-ivory/10 border border-brand-gold/55 hover:border-brand-gold hover:bg-brand-ivory hover:text-brand-purple text-xs text-brand-ivory font-medium transition-colors"
              >
                {siteConfig.contact.supportEmail}
              </a>
            </div>
          </div>

          {/* Col 2: Returns, Exchanges & Care */}
          <div className="p-5 sm:p-6 rounded-[20px] bg-brand-ivory/[0.04] border border-brand-gold/25 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-gold">
                  Return &amp; Exchange
                </h3>
                <Link
                  to="/return-policy"
                  className="text-xs text-brand-ivory/90 hover:text-brand-gold underline underline-offset-4 mt-1.5 inline-block"
                >
                  Returns &amp; Refund Policy
                </Link>
              </div>
              <Link
                to="/contact"
                className="px-4 py-2 rounded-full bg-brand-ivory/10 border border-brand-gold/55 hover:bg-brand-gold hover:text-brand-charcoal text-xs font-medium text-brand-ivory transition-colors whitespace-nowrap shrink-0"
              >
                Submit Request
              </Link>
            </div>

            <div className="flex flex-col gap-2.5 text-sm text-brand-ivory/85">
              <Link to="/size-guide" className="hover:text-brand-gold transition-colors">
                Size Guide &amp; Fit Notes
              </Link>
              <Link to="/faq" className="hover:text-brand-gold transition-colors">
                FAQ&apos;s
              </Link>
              <Link to="/about" className="hover:text-brand-gold transition-colors">
                About {siteConfig.brandName}
              </Link>
            </div>
          </div>

          {/* Col 3: Collections */}
          <div className="p-5 sm:p-6 rounded-[20px] bg-brand-ivory/[0.04] border border-brand-gold/25">
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-gold mb-4">
              Shop Collections
            </h3>
            <ul className="grid grid-cols-2 gap-y-2.5 gap-x-4 text-sm text-brand-ivory/85">
              <li>
                <Link to="/new-arrivals" className="hover:text-brand-gold transition-colors">
                  New Arrivals
                </Link>
              </li>
              <li>
                <Link to="/best-sellers" className="hover:text-brand-gold transition-colors">
                  Best Sellers
                </Link>
              </li>
              <li>
                <Link to="/category/kurtis" className="hover:text-brand-gold transition-colors">
                  Kurtis
                </Link>
              </li>
              <li>
                <Link to="/category/dresses" className="hover:text-brand-gold transition-colors">
                  Dresses
                </Link>
              </li>
              <li>
                <Link to="/category/co-ord-sets" className="hover:text-brand-gold transition-colors">
                  Co-ord Sets
                </Link>
              </li>
              <li>
                <Link to="/category/tops" className="hover:text-brand-gold transition-colors">
                  Tops
                </Link>
              </li>
              <li>
                <Link to="/category/bottoms" className="hover:text-brand-gold transition-colors">
                  Bottoms
                </Link>
              </li>
              <li>
                <Link to="/category/accessories" className="hover:text-brand-gold transition-colors">
                  Accessories
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: Help and Support */}
          <div className="p-5 sm:p-6 rounded-[20px] bg-brand-ivory/[0.04] border border-brand-gold/25 text-left">
            <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-brand-gold mb-4">
              <HelpCircle className="w-3.5 h-3.5 shrink-0 text-brand-gold" />
              <span>Help and Support</span>
            </h3>
            <ul className="space-y-2.5 text-sm text-brand-ivory/85 text-left">
              <li>
                <Link to="/privacy-policy" className="hover:text-brand-gold transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="hover:text-brand-gold transition-colors">
                  Terms &amp; Conditions
                </Link>
              </li>
              <li>
                <Link to="/return-policy" className="hover:text-brand-gold transition-colors">
                  Returns &amp; Refund Policy
                </Link>
              </li>
              <li>
                <Link to="/cancellation-policy" className="hover:text-brand-gold transition-colors">
                  Cancellation Policy
                </Link>
              </li>
              <li>
                <Link to="/shipping-policy" className="hover:text-brand-gold transition-colors">
                  Shipping Policy
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-brand-gold transition-colors">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright & Account Links */}
        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-brand-ivory/80">
          <div className="space-y-1">
            <p>
              {siteConfig.copyrightText} WhatsApp Support:{' '}
              <a
                href={buildSupportWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="text-brand-gold hover:text-brand-ivory underline underline-offset-2 font-medium"
              >
                {siteConfig.whatsapp.displayNumber}
              </a>
            </p>
            <p className="text-[11px] text-brand-ivory/65">
              Frontend Storefront Preview · Policy &amp; catalog copy are sample drafts for owner review before launch.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link to="/account" className="hover:text-brand-gold transition-colors">
              Account
            </Link>
            <Link to="/wishlist" className="hover:text-brand-gold transition-colors">
              Wishlist
            </Link>
            <Link to="/cart" className="hover:text-brand-gold transition-colors">
              Cart
            </Link>
            <Link to="/admin" className="hover:text-brand-ivory transition-colors font-medium text-brand-gold">
              Admin Demo
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
