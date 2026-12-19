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
              Introducing {siteConfig.brandName}
            </h1>
            <p className="text-base text-brand-charcoal/80 mt-5 leading-relaxed">
              {siteConfig.brandName} is a contemporary Indian womenswear label defined by poised proportions and quiet luxury. Across Farshi suits, workwear sarees, cotton sarees, and kurtis / fusion separates, every silhouette is tailored to move gracefully through modern days and celebration evenings.
            </p>
            <p className="text-xs text-brand-charcoal/65 mt-4">
              Editable brand copy — tailor these studio notes to match your founder story before launch.
            </p>
          </div>

          <div className="lg:col-span-6 aspect-[16/10] overflow-hidden rounded-[24px] bg-brand-stone border border-brand-gold/35">
            <img
              src={HERO_CAMPAIGN_IMAGE}
              alt={`${siteConfig.brandName} studio campaign`}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Philosophy & Mission */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-16">
          <div className="space-y-4">
            <p className="text-[11px] uppercase tracking-[0.18em] text-brand-purple font-medium">
              01 · Brand Philosophy
            </p>
            <h2 className="font-editorial text-3xl font-medium text-brand-charcoal">
              Your Style, Your Story.
            </h2>
            <p className="text-sm sm:text-base text-brand-charcoal/80 leading-relaxed">
              We believe clothing should support the rhythm of your life rather than overpower it. At {siteConfig.brandName}, every silhouette begins with climate-appropriate textiles—60s cambric cotton, washed flax linen, Chanderi cotton-silk, and modal knits—balanced with quiet, enduring proportions.
            </p>
          </div>

          <div className="space-y-4">
            <p className="text-[11px] uppercase tracking-[0.18em] text-brand-purple font-medium">
              02 · Our Mission
            </p>
            <h2 className="font-editorial text-3xl font-medium text-brand-charcoal">
              Thoughtful Small-Batch Craft
            </h2>
            <p className="text-sm sm:text-base text-brand-charcoal/80 leading-relaxed">
              Instead of overproducing seasonal excess, {siteConfig.brandName} releases focused, wearable capsules in considered colourways. Each garment goes through fit trials across Indian body proportions—with functional side pockets, reinforced seams, and soft breathable linings.
            </p>
          </div>
        </div>
      </section>

      {/* Editorial Visual Split + Quality Commitment */}
      <section className="bg-brand-stone border-y border-brand-gold/30">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 items-center">
          <div className="lg:col-span-5 grid grid-cols-2 gap-3 sm:gap-4">
            <div className="aspect-[3/4] overflow-hidden rounded-[22px] bg-brand-ivory border border-brand-gold/35">
              <img
                src={CATEGORY_IMAGES.kurtis}
                alt="Printed cotton kurti tailoring"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-top"
              />
            </div>
            <div className="aspect-[3/4] overflow-hidden rounded-[22px] bg-brand-ivory border border-brand-gold/35 mt-4 sm:mt-8">
              <img
                src={CATEGORY_IMAGES.accessories}
                alt="Structured canvas and leather-trimmed tote bag"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-7 lg:pl-8 space-y-6">
            <p className="text-[11px] uppercase tracking-[0.18em] text-brand-purple font-semibold">
              03 · Commitment to Quality
            </p>
            <h2 className="font-editorial text-3xl sm:text-4xl font-medium text-brand-charcoal">
              Why Customers Choose {siteConfig.brandName}
            </h2>

            <ul className="space-y-4 pt-2">
              {[
                {
                  title: 'Breathable Natural Fabrics',
                  detail:
                    'Pre-washed cottons, stonewashed linens, and mulmul linings chosen for Indian summers and humid evenings.',
                },
                {
                  title: 'Tailored Fit & Practical Details',
                  detail:
                    'Generous side-seam pockets, clean inner seam binding, and thoughtful hem lengths across sizes XS to XXL.',
                },
                {
                  title: 'Personal WhatsApp Styling & Customer Support',
                  detail:
                    `Direct, human assistance on ${siteConfig.whatsapp.displayNumber} for measurements, fabric queries, and post-order support.`,
                },
                {
                  title: 'Transparent Pricing & Honest Care',
                  detail:
                    'Clear INR pricing with applicable shipping or Cash on Delivery charges displayed separately at checkout, plus straightforward garment care notes.',
                },
              ].map((item) => (
                <li key={item.title} className="flex items-start gap-3.5">
                  <span className="w-6 h-6 rounded-full bg-brand-purple text-brand-ivory border border-brand-gold/50 flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3.5 h-3.5 text-brand-gold" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold text-brand-charcoal">{item.title}</h3>
                    <p className="text-sm text-brand-charcoal/80 mt-0.5">{item.detail}</p>
                    {item.title.includes('WhatsApp') && (
                      <p className="text-xs text-brand-charcoal/75 mt-1">
                        Email Support:{' '}
                        <a
                          href={`mailto:${siteConfig.contact.supportEmail}`}
                          className="text-brand-purple underline underline-offset-4 hover:text-brand-charcoal font-medium break-all sm:break-normal"
                        >
                          {siteConfig.contact.supportEmail}
                        </a>
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ul>

            <div className="pt-4 flex flex-col sm:flex-row flex-wrap gap-3 sm:gap-4">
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
