import { HelpCircle, MessageCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { siteConfig } from '@/src/config/siteConfig';
import { buildSupportWhatsAppUrl } from '@/src/services/whatsappService';

export function Footer() {
  return (
    <footer className="bg-brand-stone border-t border-brand-gold/30 text-brand-charcoal">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
        {/* Top Support & Policy Structure inspired by screenshot */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-10 pb-10 sm:pb-12 border-b border-brand-charcoal/15">
          {/* Col 1: Order & Contact Support */}
          <div className="space-y-6">
            <div>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="text-sm font-medium text-brand-charcoal">Order Support</h3>
                  <p className="text-xs text-brand-purple mt-1">{siteConfig.contact.businessHours}</p>
                </div>
                <a
                  href={buildSupportWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-brand-ivory border border-brand-gold/50 hover:border-brand-purple text-xs font-medium text-brand-purple transition-colors whitespace-nowrap shrink-0"
                >
                  <MessageCircle className="w-3.5 h-3.5 text-brand-gold" />
                  <span>Chat</span>
                </a>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-medium text-brand-charcoal">Contact Support</h3>
              <p className="text-xs text-brand-purple mt-1">{siteConfig.contact.responseWindow}</p>
              <a
                href={`mailto:${siteConfig.contact.supportEmail}`}
                className="inline-block max-w-full break-all sm:break-normal mt-2.5 px-3.5 py-2 bg-brand-ivory border border-brand-gold/50 hover:border-brand-purple text-xs text-brand-charcoal/80 hover:text-brand-purple transition-colors"
              >
                {siteConfig.contact.supportEmail}
              </a>
            </div>
          </div>

          {/* Col 2: Returns, Exchanges & Care */}
          <div className="space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="text-sm font-medium text-brand-charcoal">Return / Exchange Request</h3>
                <Link
                  to="/return-policy"
                  className="text-xs text-brand-purple hover:underline mt-1 inline-block"
                >
                  Returns &amp; Refund Policy
                </Link>
              </div>
              <Link
                to="/contact"
                className="px-3.5 py-2 bg-brand-ivory border border-brand-gold/50 hover:border-brand-purple text-xs font-medium text-brand-purple transition-colors whitespace-nowrap shrink-0"
              >
                Submit Request
              </Link>
            </div>

            <div className="flex flex-col gap-2 text-sm text-brand-charcoal/80">
              <Link to="/size-guide" className="hover:text-brand-purple transition-colors">
                Size Guide &amp; Fit Notes
              </Link>
              <Link to="/faq" className="hover:text-brand-purple transition-colors">
                FAQ&apos;s
              </Link>
              <Link to="/about" className="hover:text-brand-purple transition-colors">
                About {siteConfig.brandName}
              </Link>
            </div>
          </div>

          {/* Col 3: Collections */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-purple mb-4">
              Shop Collections
            </h3>
            <ul className="grid grid-cols-2 gap-y-2.5 gap-x-4 text-sm text-brand-charcoal/80">
              <li>
                <Link to="/new-arrivals" className="hover:text-brand-purple transition-colors">
                  New Arrivals
                </Link>
              </li>
              <li>
                <Link to="/best-sellers" className="hover:text-brand-purple transition-colors">
                  Best Sellers
                </Link>
              </li>
              <li>
                <Link to="/category/kurtis" className="hover:text-brand-purple transition-colors">
                  Kurtis
                </Link>
              </li>
              <li>
                <Link to="/category/dresses" className="hover:text-brand-purple transition-colors">
                  Dresses
                </Link>
              </li>
              <li>
                <Link to="/category/co-ord-sets" className="hover:text-brand-purple transition-colors">
                  Co-ord Sets
                </Link>
              </li>
              <li>
                <Link to="/category/tops" className="hover:text-brand-purple transition-colors">
                  Tops
                </Link>
              </li>
              <li>
                <Link to="/category/bottoms" className="hover:text-brand-purple transition-colors">
                  Bottoms
                </Link>
              </li>
              <li>
                <Link to="/category/accessories" className="hover:text-brand-purple transition-colors">
                  Accessories
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: Help and Support */}
          <div className="lg:text-right">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-brand-purple mb-4">
              <HelpCircle className="w-3.5 h-3.5 text-brand-gold" />
              <span>Help and Support</span>
            </div>
            <ul className="space-y-2.5 text-sm text-brand-charcoal/80">
              <li>
                <Link to="/privacy-policy" className="hover:text-brand-purple transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="hover:text-brand-purple transition-colors">
                  Terms &amp; Conditions
                </Link>
              </li>
              <li>
                <Link to="/return-policy" className="hover:text-brand-purple transition-colors">
                  Returns &amp; Refund Policy
                </Link>
              </li>
              <li>
                <Link to="/cancellation-policy" className="hover:text-brand-purple transition-colors">
                  Cancellation Policy
                </Link>
              </li>
              <li>
                <Link to="/shipping-policy" className="hover:text-brand-purple transition-colors">
                  Shipping Policy
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-brand-purple transition-colors">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright & Admin Link */}
        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-brand-charcoal/70">
          <div className="space-y-1">
            <p>
              {siteConfig.copyrightText} WhatsApp Support:{' '}
              <a
                href={buildSupportWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="text-brand-purple underline underline-offset-2 font-medium"
              >
                {siteConfig.whatsapp.displayNumber}
              </a>
            </p>
            <p className="text-[11px] text-brand-charcoal/60">
              Frontend Storefront Preview · Policy &amp; catalog copy are sample drafts for owner review before launch.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link to="/account" className="hover:text-brand-purple transition-colors">
              Account
            </Link>
            <Link to="/wishlist" className="hover:text-brand-purple transition-colors">
              Wishlist
            </Link>
            <Link to="/cart" className="hover:text-brand-purple transition-colors">
              Cart
            </Link>
            <Link to="/admin" className="hover:text-brand-purple transition-colors font-medium text-brand-purple">
              Admin Demo
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
