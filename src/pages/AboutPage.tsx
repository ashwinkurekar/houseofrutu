import { ArrowRight, Check } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageMeta } from '@/src/components/PageMeta';
import { siteConfig } from '@/src/config/siteConfig';
import { CATEGORY_IMAGES, HERO_CAMPAIGN_IMAGE } from '@/src/data/products';

export function AboutPage() {
  return (
    <div className="bg-brand-ivory">
      <PageMeta
        title={`About Us — ${siteConfig.brandName}`}
        description={`Discover the story, philosophy, and craftsmanship behind ${siteConfig.brandName} — ${siteConfig.tagline}`}
      />

      {/* Header Banner */}
      <section className="bg-brand-stone border-b border-brand-gold/30">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 items-center">
          <div className="lg:col-span-6">
            <p className="text-[11px] uppercase tracking-[0.2em] text-brand-purple font-semibold">
              Our Brand Story · {siteConfig.tagline}
            </p>
            <h1 className="font-editorial text-3xl sm:text-5xl lg:text-6xl font-medium text-brand-charcoal mt-3 leading-[1.08] text-balance">
              About {siteConfig.brandName}
            </h1>
            <p className="text-base text-brand-charcoal/85 mt-5 leading-relaxed">
              House of Rutu makes modern workwear with a traditional soul: block-printed cotton clothes for the workplace and beyond.
            </p>
            <p className="text-sm sm:text-base text-brand-charcoal/80 mt-4 leading-relaxed">
              Made for women who move between work, home, and quiet celebrations. Our focus is on working women aged 16 to 50, while welcoming anyone who loves calm, easy Indian wear.
            </p>
          </div>

          <div className="lg:col-span-6 aspect-[16/10] overflow-hidden rounded-[24px] bg-brand-stone border border-brand-gold/35">
            <img
              src={HERO_CAMPAIGN_IMAGE}
              alt={`${siteConfig.brandName} — ${siteConfig.tagline}`}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Meaning & Brand Direction */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-16">
          <div className="space-y-4">
            <p className="text-[11px] uppercase tracking-[0.18em] text-brand-purple font-medium">
              01 · The Name
            </p>
            <h2 className="font-editorial text-3xl font-medium text-brand-charcoal">
              Rutu (ऋतु) Means Season
            </h2>
            <p className="text-sm sm:text-base text-brand-charcoal/80 leading-relaxed">
              Our tagline is simple: &ldquo;{siteConfig.tagline}&rdquo; Like the seasons, our clothes are meant to feel natural through changing days and occasions. They are designed to take you comfortably from the workplace to after work.
            </p>
          </div>

          <div className="space-y-4">
            <p className="text-[11px] uppercase tracking-[0.18em] text-brand-purple font-medium">
              02 · Launch &amp; Future Direction
            </p>
            <h2 className="font-editorial text-3xl font-medium text-brand-charcoal">
              Launching {siteConfig.launchDate}
            </h2>
            <p className="text-sm sm:text-base text-brand-charcoal/80 leading-relaxed">
              Our first launch collection focuses on Farshi salwar suits, opening on {siteConfig.launchDate}. Looking ahead, we plan to introduce cotton sarees with a focus on workwear sarees as a future collection.
            </p>
            <p className="text-xs text-brand-charcoal/65 leading-relaxed">
              Future saree collections are part of our upcoming direction and are not yet listed for purchase.
            </p>
          </div>
        </div>
      </section>

      {/* Visual Split + Print & Design Direction */}
      <section className="bg-brand-stone border-y border-brand-gold/30">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 items-center">
          <div className="lg:col-span-5 grid grid-cols-2 gap-3 sm:gap-4">
            <div className="aspect-[3/4] overflow-hidden rounded-[22px] bg-brand-ivory border border-brand-gold/35">
              <img
                src={CATEGORY_IMAGES.kurtis}
                alt="Printed cotton kurti"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-top"
              />
            </div>
            <div className="aspect-[3/4] overflow-hidden rounded-[22px] bg-brand-ivory border border-brand-gold/35 mt-4 sm:mt-8">
              <img
                src={CATEGORY_IMAGES.accessories}
                alt="Everyday tote bag"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-7 lg:pl-8 space-y-6">
            <p className="text-[11px] uppercase tracking-[0.18em] text-brand-purple font-semibold">
              03 · Print &amp; Design Direction
            </p>
            <h2 className="font-editorial text-3xl sm:text-4xl font-medium text-brand-charcoal">
              Quiet Prints, Easy Cotton Wear
            </h2>
            <p className="text-sm sm:text-base text-brand-charcoal/80 leading-relaxed">
              Our design identity draws from block prints and cotton. Each season guides our pattern language toward calm, wearable pieces rather than loud trends.
            </p>

            <ul className="space-y-4 pt-2">
              {[
                {
                  title: 'Small Florals and Buti',
                  detail: 'Delicate floral motifs and small scattered prints made for everyday ease.',
                },
                {
                  title: 'Geometric and Jaal Patterns',
                  detail: 'Balanced repeating lines and classic open-lattice designs.',
                },
                {
                  title: 'Stripes, Checks and Plain Designs with Borders',
                  detail: 'Clean structure paired with simple, thoughtful borders.',
                },
                {
                  title: 'Paisley and Ambi Patterns',
                  detail: 'Traditional mango motifs used sparingly for subtle character.',
                },
              ].map((item) => (
                <li key={item.title} className="flex items-start gap-3.5">
                  <span className="w-6 h-6 rounded-full bg-brand-purple text-brand-ivory border border-brand-gold/50 flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3.5 h-3.5 text-brand-gold" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold text-brand-charcoal">{item.title}</h3>
                    <p className="text-sm text-brand-charcoal/80 mt-0.5">{item.detail}</p>
                  </div>
                </li>
              ))}
            </ul>

            <p className="text-xs text-brand-charcoal/70 leading-relaxed">
              Pattern availability varies by release. Need sizing or order help? Message us on WhatsApp at {siteConfig.whatsapp.displayNumber} or email{' '}
              <a
                href={`mailto:${siteConfig.contact.supportEmail}`}
                className="text-brand-purple underline underline-offset-4 hover:text-brand-charcoal font-medium break-all sm:break-normal"
              >
                {siteConfig.contact.supportEmail}
              </a>
              .
            </p>

            <div className="pt-2 flex flex-col sm:flex-row flex-wrap gap-3 sm:gap-4">
              <Link
                to="/shop"
                className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-brand-purple text-brand-ivory text-xs font-semibold uppercase tracking-[0.14em] rounded-full hover:bg-brand-purple-hover transition-colors"
              >
                <span>Explore Collection</span>
                <ArrowRight className="w-4 h-4 shrink-0 text-brand-gold" />
              </Link>
              <Link
                to="/contact-us"
                className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-7 py-3.5 border border-brand-purple text-brand-purple text-xs font-semibold uppercase tracking-[0.14em] rounded-full bg-brand-ivory hover:bg-brand-purple hover:text-brand-ivory transition-colors"
              >
                <span>Contact Us</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
