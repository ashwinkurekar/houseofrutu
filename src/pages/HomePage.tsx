import { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageMeta } from '@/src/components/PageMeta';
import { ProductCard } from '@/src/components/ProductCard';
import { siteConfig } from '@/src/config/siteConfig';
import { useCatalog } from '@/src/context/AdminDemoContext';
import {
  CATEGORY_IMAGES,
  CATEGORY_METADATA,
  HERO_CAMPAIGN_IMAGE,
  SIGNATURE_COLLECTIONS,
} from '@/src/data/products';
import { fetchRecentApprovedReviews } from '@/src/services/storefrontService';
import { ProductReviewRecord } from '@/src/types/store';

export function HomePage() {
  const { products } = useCatalog();
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterError, setNewsletterError] = useState('');
  const [newsletterSubmitted, setNewsletterSubmitted] = useState(false);
  const [recentReviews, setRecentReviews] = useState<
    Array<ProductReviewRecord & { productName?: string }>
  >([]);
  const [loadingReviews, setLoadingReviews] = useState(true);

  useEffect(() => {
    let active = true;
    fetchRecentApprovedReviews(3)
      .then(({ reviews }) => {
        if (active) setRecentReviews(reviews);
      })
      .catch(() => {
        if (active) setRecentReviews([]);
      })
      .finally(() => {
        if (active) setLoadingReviews(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const newArrivals = products.filter((p) => p.isNewArrival).slice(0, 4);
  const bestSellers = products.filter((p) => p.isBestSeller).slice(0, 4);

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newsletterEmail.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(trimmed)) {
      setNewsletterError('Please enter a valid email address.');
      setNewsletterSubmitted(false);
      return;
    }
    setNewsletterError('');
    setNewsletterSubmitted(true);
  };

  return (
    <div>
      <PageMeta
        title={`${siteConfig.brandName} — ${siteConfig.tagline}`}
        description={siteConfig.description}
      />

      {/* A. HERO CAMPAIGN SECTION */}
      <section className="relative w-full min-h-[440px] sm:min-h-[540px] lg:min-h-[640px] flex items-end overflow-hidden bg-brand-purple">
        <img
          src={HERO_CAMPAIGN_IMAGE}
          alt={`${siteConfig.brandName} — ${siteConfig.tagline}`}
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-brand-charcoal/85 via-brand-charcoal/40 to-brand-charcoal/15" />

        <div className="relative z-10 max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 lg:py-20 text-brand-ivory">
          <p className="text-[11px] sm:text-xs uppercase tracking-[0.2em] sm:tracking-[0.24em] text-brand-gold font-semibold">
            {siteConfig.brandName} · Contemporary Indian Womenswear
          </p>
          <h1 className="font-editorial text-3xl min-[375px]:text-4xl sm:text-6xl lg:text-[64px] font-medium leading-[1.08] sm:leading-[1.05] mt-2.5 sm:mt-3 max-w-2xl text-balance">
            {siteConfig.tagline}
          </h1>
          <p className="text-sm sm:text-base text-brand-ivory/90 mt-3 sm:mt-4 max-w-xl leading-relaxed">
            Signature Farshi suits, polished workwear sarees, effortless cotton drapes, and kurtis / fusion separates designed with modern poise.
          </p>
          <div className="mt-6 sm:mt-8 flex flex-wrap items-center gap-3 sm:gap-4">
            <Link
              to="/shop"
              className="inline-flex items-center justify-center gap-2 px-5 sm:px-7 py-3 sm:py-3.5 bg-brand-purple text-brand-ivory border border-brand-gold text-xs font-semibold uppercase tracking-[0.14em] sm:tracking-[0.16em] hover:bg-brand-purple-hover transition-colors"
            >
              <span>Shop Now</span>
              <ArrowRight className="w-4 h-4 text-brand-gold" />
            </Link>
            <Link
              to="/shop?edit=farshi-suits"
              className="inline-flex items-center justify-center gap-2 px-5 sm:px-7 py-3 sm:py-3.5 border border-brand-gold bg-brand-charcoal/45 text-brand-ivory text-xs font-semibold uppercase tracking-[0.14em] sm:tracking-[0.16em] hover:bg-brand-gold hover:text-brand-charcoal transition-colors"
            >
              <span>Explore Farshi Suits</span>
            </Link>
          </div>
        </div>
      </section>

      {/* B. SIGNATURE COLLECTIONS (BRAND GUIDELINES V1.0) */}
      <section className="bg-brand-stone/60 border-b border-brand-gold/30">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 sm:mb-10">
            <div>
              <p className="text-[11px] uppercase tracking-[0.18em] text-brand-purple font-medium">
                {siteConfig.brandName} · Signature Edits
              </p>
              <h2 className="font-editorial text-3xl sm:text-4xl font-medium text-brand-charcoal mt-1.5">
                Four Signature Collections
              </h2>
            </div>
            <Link
              to="/shop"
              className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-purple inline-flex items-center gap-1.5 hover:underline underline-offset-4"
            >
              <span>Explore All Pieces</span>
              <ArrowRight className="w-3.5 h-3.5 text-brand-gold" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
            {SIGNATURE_COLLECTIONS.map((col) => (
              <article
                key={col.id}
                className="group bg-brand-ivory border border-brand-gold/35 flex flex-col justify-between overflow-hidden"
              >
                <div>
                  <Link to={col.to} className="block aspect-[3/4] w-full overflow-hidden bg-brand-stone">
                    <img
                      src={col.image}
                      alt={`${col.title} — ${col.subtitleBadge} at ${siteConfig.brandName}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </Link>
                  <div className="p-4 sm:p-5">
                    <p className="text-[10px] sm:text-[11px] uppercase tracking-[0.16em] text-brand-purple font-semibold">
                      {col.subtitleBadge}
                    </p>
                    <h3 className="font-editorial text-2xl font-medium text-brand-charcoal mt-1">
                      {col.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-brand-charcoal/80 mt-2 leading-relaxed">
                      {col.description}
                    </p>
                  </div>
                </div>
                <div className="px-4 sm:px-5 pb-4 sm:pb-5 pt-1">
                  <Link
                    to={col.to}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-brand-purple border-b border-brand-gold pb-0.5 hover:text-brand-purple-hover"
                  >
                    <span>Shop Now</span>
                    <ArrowRight className="w-3.5 h-3.5 text-brand-gold transition-transform group-hover:translate-x-1" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* C. SHOP BY CATEGORY */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 sm:mb-10">
          <div>
            <p className="text-[11px] uppercase tracking-[0.18em] text-brand-purple font-medium">
              Curated Wardrobe
            </p>
            <h2 className="font-editorial text-3xl sm:text-4xl font-medium text-brand-charcoal mt-1.5">
              Shop by Category
            </h2>
          </div>
          <Link
            to="/shop"
            className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-purple inline-flex items-center gap-1.5 hover:underline underline-offset-4"
          >
            <span>View Full Catalogue</span>
            <ArrowRight className="w-3.5 h-3.5 text-brand-gold" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5 sm:gap-5">
          {CATEGORY_METADATA.map((cat) => (
            <Link
              key={cat.slug}
              to={`/category/${cat.slug}`}
              className="group block min-w-0"
            >
              <div className="aspect-[3/4] w-full overflow-hidden bg-brand-stone border border-brand-gold/25">
                <img
                  src={CATEGORY_IMAGES[cat.slug]}
                  alt={`${cat.label} — ${siteConfig.brandName}`}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.04]"
                />
              </div>
              <div className="pt-2.5 sm:pt-3">
                <h3 className="text-sm font-medium text-brand-charcoal group-hover:text-brand-purple transition-colors">
                  {cat.label}
                </h3>
                <p className="text-xs text-brand-charcoal/70 mt-0.5 line-clamp-1">
                  {cat.tagline}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* D. NEW ARRIVALS */}
      <section className="bg-brand-stone border-y border-brand-charcoal/15">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 sm:mb-10">
            <div>
              <p className="text-[11px] uppercase tracking-[0.18em] text-brand-purple font-medium">
                Season Drop
              </p>
              <h2 className="font-editorial text-3xl sm:text-4xl font-medium text-brand-charcoal mt-1.5">
                New Arrivals
              </h2>
            </div>
            <Link
              to="/new-arrivals"
              className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-purple inline-flex items-center gap-1.5 hover:underline underline-offset-4"
            >
              <span>Shop All New In</span>
              <ArrowRight className="w-3.5 h-3.5 text-brand-gold" />
            </Link>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-3.5 gap-y-7 sm:gap-6 lg:gap-8">
            {newArrivals.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* E. TRENDING COLLECTION BANNER */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 bg-brand-stone border border-brand-gold/40 items-stretch">
          <div className="lg:col-span-6 p-6 sm:p-12 lg:p-16 flex flex-col justify-center">
            <p className="text-[11px] uppercase tracking-[0.18em] text-brand-purple font-semibold">
              Featured Edit
            </p>
            <h2 className="font-editorial text-3xl sm:text-4xl lg:text-5xl font-medium text-brand-charcoal mt-3 leading-tight text-balance">
              Traditional Meets Contemporary
            </h2>
            <p className="text-sm sm:text-base text-brand-charcoal/80 mt-4 leading-relaxed max-w-lg">
              Cut for busy workdays and calm evenings. Explore matched co-ord sets, kurtis, and fluid separates tailored at {siteConfig.brandName}.
            </p>
            <div className="mt-7 sm:mt-8 flex flex-wrap gap-3 sm:gap-4">
              <Link
                to="/shop?edit=kurtis-fusion"
                className="px-5 sm:px-6 py-3 bg-brand-purple text-brand-ivory text-xs font-semibold uppercase tracking-[0.14em] hover:bg-brand-purple-hover transition-colors"
              >
                Shop Kurtis / Fusion
              </Link>
              <Link
                to="/best-sellers"
                className="px-5 sm:px-6 py-3 border border-brand-purple text-brand-purple bg-brand-ivory/70 text-xs font-semibold uppercase tracking-[0.14em] hover:bg-brand-purple hover:text-brand-ivory transition-colors"
              >
                Most Wanted
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 aspect-[4/3] sm:aspect-[16/10] lg:aspect-auto lg:min-h-[460px] overflow-hidden">
            <img
              src={CATEGORY_IMAGES['co-ord-sets']}
              alt={`Kurtis and contemporary separates — ${siteConfig.brandName}`}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-top"
            />
          </div>
        </div>
      </section>

      {/* F. BEST SELLERS */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pb-12 sm:pb-16 lg:pb-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 sm:mb-10">
          <div>
            <p className="text-[11px] uppercase tracking-[0.18em] text-brand-purple font-medium">
              Most Wanted
            </p>
            <h2 className="font-editorial text-3xl sm:text-4xl font-medium text-brand-charcoal mt-1.5">
              Best Sellers
            </h2>
          </div>
          <Link
            to="/best-sellers"
            className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-purple inline-flex items-center gap-1.5 hover:underline underline-offset-4"
          >
            <span>Shop Best Sellers</span>
            <ArrowRight className="w-3.5 h-3.5 text-brand-gold" />
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-3.5 gap-y-7 sm:gap-6 lg:gap-8">
          {bestSellers.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* G. PROMOTIONAL SECTION */}
      <section className="bg-brand-stone border-y border-brand-charcoal/15">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-14">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
            <Link
              to="/new-arrivals"
              className="group p-6 sm:p-8 bg-brand-ivory border border-brand-gold/40 hover:border-brand-purple transition-colors flex flex-col justify-between min-h-[180px] sm:min-h-[200px]"
            >
              <div>
                <p className="text-[11px] uppercase tracking-[0.16em] text-brand-purple font-semibold">
                  01 · Seasonal Showcase
                </p>
                <h3 className="font-editorial text-2xl font-medium text-brand-charcoal mt-2">
                  New Season Collection
                </h3>
                <p className="text-sm text-brand-charcoal/80 mt-2">
                  Printed cambric cotton kurtis, breezy midis, and festive Chanderi editions.
                </p>
              </div>
              <span className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-brand-purple">
                <span>Explore New In</span>
                <ArrowRight className="w-3.5 h-3.5 text-brand-gold transition-transform group-hover:translate-x-1" />
              </span>
            </Link>

            <Link
              to="/shop?sort=price-asc"
              className="group p-6 sm:p-8 bg-brand-purple text-brand-ivory border border-brand-gold/60 flex flex-col justify-between min-h-[180px] sm:min-h-[200px]"
            >
              <div>
                <p className="text-[11px] uppercase tracking-[0.16em] text-brand-gold font-semibold">
                  02 · Curated Value
                </p>
                <h3 className="font-editorial text-2xl font-medium mt-2">
                  Select Seasonal Savings
                </h3>
                <p className="text-sm text-brand-ivory/85 mt-2">
                  Browse current price edits across everyday kurtis, straight pants, and accessories.
                </p>
              </div>
              <span className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-brand-ivory">
                <span>Shop Curated Offers</span>
                <ArrowRight className="w-3.5 h-3.5 text-brand-gold transition-transform group-hover:translate-x-1" />
              </span>
            </Link>

            <Link
              to="/category/tops"
              className="group p-6 sm:p-8 bg-brand-ivory border border-brand-gold/40 hover:border-brand-purple transition-colors flex flex-col justify-between min-h-[180px] sm:min-h-[200px]"
            >
              <div>
                <p className="text-[11px] uppercase tracking-[0.16em] text-brand-purple font-semibold">
                  03 · Wardrobe Foundations
                </p>
                <h3 className="font-editorial text-2xl font-medium text-brand-charcoal mt-2">
                  Everyday Essentials
                </h3>
                <p className="text-sm text-brand-charcoal/80 mt-2">
                  Crisp poplin shirts, ribbed knits, and wide-leg trousers made for repeat wear.
                </p>
              </div>
              <span className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-brand-purple">
                <span>Shop Foundations</span>
                <ArrowRight className="w-3.5 h-3.5 text-brand-gold transition-transform group-hover:translate-x-1" />
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* H. BRAND INTRODUCTION */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20 border-b border-brand-stone">
        <div className="max-w-3xl mx-auto text-center">
          <p className="text-[11px] uppercase tracking-[0.18em] text-brand-purple font-medium">
            Our Philosophy · {siteConfig.tagline}
          </p>
          <h2 className="font-editorial text-3xl sm:text-5xl font-medium text-brand-charcoal mt-2 text-balance">
            About {siteConfig.brandName}
          </h2>
          <p className="text-sm sm:text-base text-brand-charcoal/80 mt-4 sm:mt-5 leading-relaxed">
            Rooted in contemporary Indian womenswear and calm architectural proportions,{' '}
            <strong className="text-brand-charcoal">{siteConfig.brandName}</strong> brings together Farshi suits, polished workwear sarees, breathable cotton sarees, and kurtis / fusion pieces designed to carry effortlessly from workday schedules to celebration evenings—backed by seamless checkout and personal WhatsApp sizing assistance.
          </p>
          <Link
            to="/about"
            className="mt-7 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-brand-purple border-b border-brand-gold pb-1 hover:text-brand-purple-hover hover:border-brand-purple transition-colors"
          >
            <span>Read Our Brand Story</span>
            <ArrowRight className="w-3.5 h-3.5 text-brand-gold" />
          </Link>
        </div>
      </section>

      {/* I. GENUINE CUSTOMER REVIEWS */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-8 sm:mb-10">
          <div>
            <p className="text-[11px] uppercase tracking-[0.18em] text-brand-purple font-medium">
              Customer Impressions
            </p>
            <h2 className="font-editorial text-3xl sm:text-4xl font-medium text-brand-charcoal mt-1.5">
              Verified Client Reviews
            </h2>
          </div>
          <Link
            to="/shop"
            className="text-xs font-medium text-brand-purple underline underline-offset-4"
          >
            Share a review on any product page
          </Link>
        </div>

        {loadingReviews ? (
          <div className="p-8 bg-brand-stone/60 border border-brand-gold/30 text-center text-xs text-brand-charcoal/70">
            Loading verified customer reviews...
          </div>
        ) : recentReviews.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
            {recentReviews.map((review) => (
              <blockquote
                key={review.id}
                className="p-6 sm:p-7 bg-brand-stone border border-brand-gold/35 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-1 mb-3">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`w-3.5 h-3.5 ${
                          i < review.rating
                            ? 'fill-brand-gold text-brand-gold'
                            : 'text-brand-charcoal/20'
                        }`}
                      />
                    ))}
                  </div>
                  {review.title && (
                    <p className="text-sm font-semibold text-brand-charcoal mb-1.5">
                      {review.title}
                    </p>
                  )}
                  <p className="text-sm text-brand-charcoal/85 leading-relaxed">
                    &ldquo;{review.comment}&rdquo;
                  </p>
                </div>
                <footer className="mt-6 pt-4 border-t border-brand-charcoal/15">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-brand-purple">
                      {review.reviewerName}
                    </p>
                    {review.isVerifiedBuyer && (
                      <span className="text-[10px] uppercase tracking-[0.12em] text-[#3C6E47] font-semibold">
                        Verified Buyer
                      </span>
                    )}
                  </div>
                  {review.productName && (
                    <p className="text-xs text-brand-charcoal/70 mt-0.5">
                      {review.productName}
                    </p>
                  )}
                </footer>
              </blockquote>
            ))}
          </div>
        ) : (
          <div className="p-8 sm:p-10 bg-brand-stone/60 border border-brand-gold/35 text-center space-y-2">
            <p className="font-editorial text-2xl text-brand-charcoal">
              No verified customer reviews published yet
            </p>
            <p className="text-xs sm:text-sm text-brand-charcoal/75 max-w-lg mx-auto">
              Verified customer impressions will appear here as shoppers review their purchases directly on each garment page.
            </p>
          </div>
        )}
      </section>

      {/* J. NEWSLETTER SECTION */}
      <section className="bg-brand-purple text-brand-ivory border-t border-brand-gold/40">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <div className="max-w-xl mx-auto text-center">
            <p className="text-[11px] uppercase tracking-[0.2em] text-brand-gold font-semibold">
              {siteConfig.brandName} Journal
            </p>
            <h2 className="font-editorial text-3xl sm:text-4xl font-medium mt-2">
              Receive First Access to New Drops
            </h2>
            <p className="text-sm text-brand-ivory/85 mt-3">
              Preview seasonal lookbooks, new collection launches, and studio notes.
            </p>

            <form
              onSubmit={handleNewsletterSubmit}
              noValidate
              className="mt-7 flex flex-col sm:flex-row gap-3"
            >
              <label htmlFor="newsletter-email" className="sr-only">
                Email address
              </label>
              <input
                id="newsletter-email"
                type="email"
                value={newsletterEmail}
                onChange={(e) => {
                  setNewsletterEmail(e.target.value);
                  if (newsletterError) setNewsletterError('');
                }}
                placeholder="Enter your email address"
                className="flex-1 min-w-0 px-4 py-3.5 bg-brand-ivory/10 border border-brand-gold/50 text-brand-ivory placeholder:text-brand-ivory/65 text-sm focus:outline-none focus:border-brand-gold"
              />
              <button
                type="submit"
                className="px-7 py-3.5 bg-brand-gold text-brand-charcoal text-xs font-semibold uppercase tracking-[0.14em] hover:bg-brand-ivory transition-colors whitespace-nowrap shrink-0"
              >
                Subscribe
              </button>
            </form>

            {newsletterError && (
              <p className="text-xs text-brand-ivory mt-3 underline underline-offset-4">{newsletterError}</p>
            )}

            {newsletterSubmitted && (
              <div className="mt-4 p-3.5 bg-brand-ivory/10 border border-brand-gold/45 text-xs text-brand-ivory flex items-start gap-2.5 text-left">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-brand-gold" />
                <span>
                  Email format validated for <strong>{newsletterEmail.trim()}</strong>. Newsletter storage is currently in frontend preview mode and will be activated once a dedicated mailing integration is connected.
                </span>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
