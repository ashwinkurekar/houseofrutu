import { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageMeta } from '@/src/components/PageMeta';
import { ProductCard } from '@/src/components/ProductCard';
import { formatINR, siteConfig } from '@/src/config/siteConfig';
import { useCatalog } from '@/src/context/AdminDemoContext';
import { useAuth } from '@/src/context/AuthContext';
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
  const { user } = useAuth();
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

      {/* A. LUXURY EDITORIAL HERO BANNER */}
      <section className="relative w-full min-h-[460px] sm:min-h-[560px] lg:min-h-[650px] flex items-end overflow-hidden bg-brand-stone rounded-b-[24px] sm:rounded-b-[30px]">
        <img
          src={HERO_CAMPAIGN_IMAGE}
          alt={`${siteConfig.brandName} — ${siteConfig.tagline}`}
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />

        {/* Subtle antique-gold inset editorial hairline on tablet/desktop */}
        <div
          aria-hidden="true"
          className="hidden sm:block pointer-events-none absolute inset-4 lg:inset-6 rounded-[20px] border border-brand-gold/40"
        />

        <div className="relative z-10 max-w-[1440px] w-full mx-auto px-4 sm:px-8 lg:px-12 py-10 sm:py-16 lg:py-20 text-brand-ivory">
          <div className="inline-flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="w-6 h-px bg-brand-gold shadow-[0_1px_4px_rgba(41,35,33,0.75)]"
            />
            <p className="text-[11px] sm:text-xs uppercase tracking-[0.2em] sm:tracking-[0.24em] text-brand-ivory font-semibold [text-shadow:0_2px_12px_rgba(41,35,33,0.9),0_1px_3px_rgba(0,0,0,0.85)]">
              {siteConfig.brandName} · Modern Workwear with a Traditional Soul
            </p>
          </div>
          <h1 className="font-editorial text-3xl min-[375px]:text-4xl sm:text-6xl lg:text-[66px] font-medium leading-[1.06] sm:leading-[1.03] mt-3 max-w-2xl text-balance [text-shadow:0_2px_16px_rgba(41,35,33,0.75),0_1px_4px_rgba(41,35,33,0.85)]">
            {siteConfig.tagline}
          </h1>
          <p className="text-sm sm:text-base text-brand-ivory mt-3 sm:mt-4 max-w-xl leading-relaxed [text-shadow:0_1px_12px_rgba(41,35,33,0.82),0_1px_3px_rgba(41,35,33,0.9)]">
            Block-printed cotton clothes for the workplace and beyond. Launching {siteConfig.launchDate} with Farshi salwar suits.
          </p>
          <div className="mt-6 sm:mt-8 flex flex-wrap items-center gap-3 sm:gap-4">
            <Link
              to="/shop"
              className="inline-flex items-center justify-center gap-2.5 px-7 sm:px-8 py-3.5 rounded-full bg-brand-gold text-brand-purple text-xs font-semibold uppercase tracking-[0.16em] hover:bg-brand-ivory hover:text-brand-purple transition-colors shadow-[0_10px_25px_-10px_rgba(41,35,33,0.5)]"
            >
              <span>Shop Now</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/shop?edit=farshi-suits"
              className="inline-flex items-center justify-center gap-2 px-6 sm:px-7 py-3.5 rounded-full border border-brand-gold/80 bg-brand-purple text-brand-ivory text-xs font-semibold uppercase tracking-[0.15em] hover:bg-brand-ivory hover:text-brand-purple transition-colors shadow-[0_10px_25px_-10px_rgba(41,35,33,0.45)]"
            >
              <span>Explore Farshi Suits</span>
            </Link>
          </div>
        </div>
      </section>

      {/* B. SHOPPING BENEFITS BAR */}
      <section className="bg-brand-stone border-b border-brand-gold/35">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {[
              {
                icon: Sparkles,
                title: 'Block-Printed Cotton',
                detail: 'Modern workwear with a traditional soul',
              },
              {
                icon: Truck,
                title: 'Complimentary Shipping',
                detail: `On orders ${formatINR(siteConfig.shipping.freeShippingThreshold)}+ across India`,
              },
              {
                icon: ShieldCheck,
                title: 'Verified Secure Checkout',
                detail: 'Protected UPI, cards & netbanking',
              },
              {
                icon: MessageCircle,
                title: 'Personal WhatsApp Styling',
                detail: `Sizing guidance on ${siteConfig.whatsapp.displayNumber}`,
              },
            ].map((benefit) => {
              const Icon = benefit.icon;
              return (
                <div
                  key={benefit.title}
                  className="flex items-start gap-3 p-3 sm:p-3.5 rounded-[16px] bg-brand-ivory/75 border border-brand-gold/30"
                >
                  <span className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-brand-purple text-brand-gold border border-brand-gold/55 flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <h2 className="font-sans text-xs sm:text-sm font-semibold text-brand-purple leading-snug">
                      {benefit.title}
                    </h2>
                    <p className="text-[11px] sm:text-xs text-brand-charcoal/75 mt-0.5 leading-snug">
                      {benefit.detail}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* C. CIRCULAR FRAMED SHOPPING CATEGORIES */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 sm:mb-12">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-brand-purple font-semibold">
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

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-x-4 gap-y-7 sm:gap-6 lg:gap-7">
          {CATEGORY_METADATA.map((cat) => (
            <Link
              key={cat.slug}
              to={`/category/${cat.slug}`}
              className="group flex flex-col items-center text-center min-w-0"
            >
              <div className="w-full max-w-[180px] aspect-square rounded-full p-1.5 bg-brand-stone border border-brand-gold/65 group-hover:border-brand-purple group-hover:shadow-[0_14px_28px_-12px_rgba(50,26,61,0.28)] transition-all duration-300">
                <div className="w-full h-full rounded-full overflow-hidden bg-brand-ivory">
                  <img
                    src={CATEGORY_IMAGES[cat.slug]}
                    alt={`${cat.label} — ${siteConfig.brandName}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.06]"
                  />
                </div>
              </div>
              <div className="pt-3 sm:pt-3.5 px-1">
                <h3 className="font-editorial text-lg sm:text-xl font-semibold text-brand-charcoal group-hover:text-brand-purple transition-colors">
                  {cat.label}
                </h3>
                <p className="text-[11px] sm:text-xs text-brand-charcoal/70 mt-0.5 line-clamp-1">
                  {cat.tagline}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* D. FOUR SIGNATURE COLLECTIONS */}
      <section className="bg-brand-stone/65 border-y border-brand-gold/30">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 sm:mb-10">
            <div>
              <p className="text-[11px] uppercase tracking-[0.2em] text-brand-purple font-semibold">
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
                className="group bg-brand-ivory border border-brand-gold/40 hover:border-brand-purple rounded-[20px] p-2.5 flex flex-col justify-between overflow-hidden transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-16px_rgba(50,26,61,0.24)]"
              >
                <div>
                  <Link
                    to={col.to}
                    className="block aspect-[3/4] w-full rounded-[14px] overflow-hidden bg-brand-stone"
                  >
                    <img
                      src={col.image}
                      alt={`${col.title} — ${col.subtitleBadge} at ${siteConfig.brandName}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </Link>
                  <div className="px-2 sm:px-3 pt-4 pb-2">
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
                <div className="px-2 sm:px-3 pb-2.5 pt-1">
                  <Link
                    to={col.to}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-brand-gold/50 bg-brand-stone/45 text-xs font-semibold uppercase tracking-[0.14em] text-brand-purple hover:bg-brand-purple hover:text-brand-ivory transition-colors"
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

      {/* E. BESTSELLING PRODUCTS */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 sm:mb-10">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-brand-purple font-semibold">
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

      {/* F. PREMIUM VELVET PURPLE PROMOTIONAL BANNER */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pb-12 sm:pb-16 lg:pb-20">
        <div className="relative grid grid-cols-1 lg:grid-cols-12 bg-brand-purple text-brand-ivory border border-brand-gold/70 rounded-[28px] items-stretch overflow-hidden">
          <div className="lg:col-span-6 p-6 sm:p-12 lg:p-16 flex flex-col justify-center relative">
            <div
              aria-hidden="true"
              className="hidden sm:block pointer-events-none absolute inset-3.5 rounded-[20px] border border-brand-gold/25"
            />
            <div className="relative z-10">
              <div className="inline-flex items-center gap-2">
                <span aria-hidden="true" className="w-5 h-px bg-brand-gold" />
                <p className="text-[11px] uppercase tracking-[0.2em] text-brand-gold font-semibold">
                  Featured Edit · Kurtis / Fusion
                </p>
              </div>
              <h2 className="font-editorial text-3xl sm:text-4xl lg:text-5xl font-medium text-brand-ivory mt-3 leading-tight text-balance">
                Traditional Meets Contemporary
              </h2>
              <p className="text-sm sm:text-base text-brand-ivory/85 mt-4 leading-relaxed max-w-lg">
                Easy silhouettes made for the workplace and after work. Browse kurtis, co-ord sets, and everyday separates from {siteConfig.brandName}.
              </p>
              <div className="mt-7 sm:mt-8 flex flex-wrap gap-3 sm:gap-4">
                <Link
                  to="/shop?edit=kurtis-fusion"
                  className="px-6 py-3.5 rounded-full bg-brand-gold text-brand-purple text-xs font-semibold uppercase tracking-[0.14em] hover:bg-brand-ivory hover:text-brand-purple transition-colors"
                >
                  Shop Kurtis / Fusion
                </Link>
                <Link
                  to="/new-arrivals"
                  className="px-6 py-3.5 rounded-full border border-brand-gold/75 text-brand-ivory text-xs font-semibold uppercase tracking-[0.14em] hover:bg-brand-ivory hover:text-brand-purple transition-colors"
                >
                  View New Arrivals
                </Link>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 aspect-[4/3] sm:aspect-[16/10] lg:aspect-auto lg:min-h-[460px] overflow-hidden border-t lg:border-t-0 lg:border-l border-brand-gold/40">
            <img
              src={CATEGORY_IMAGES['co-ord-sets']}
              alt={`Kurtis and contemporary separates — ${siteConfig.brandName}`}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-top"
            />
          </div>
        </div>
      </section>

      {/* G. NEW ARRIVALS */}
      <section className="bg-brand-stone border-y border-brand-gold/30">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 sm:mb-10">
            <div>
              <p className="text-[11px] uppercase tracking-[0.2em] text-brand-purple font-semibold">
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

      {/* H. BRAND STORY & VERIFIED CLIENT REVIEWS */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20 border-b border-brand-gold/25">
        <div className="max-w-3xl mx-auto text-center pb-12 sm:pb-16 border-b border-brand-stone">
          <p className="text-[11px] uppercase tracking-[0.2em] text-brand-purple font-semibold">
            Our Philosophy · {siteConfig.tagline}
          </p>
          <h2 className="font-editorial text-3xl sm:text-5xl font-medium text-brand-charcoal mt-2 text-balance">
            About {siteConfig.brandName}
          </h2>
          <p className="text-sm sm:text-base text-brand-charcoal/80 mt-4 sm:mt-5 leading-relaxed">
            <strong className="text-brand-charcoal">{siteConfig.brandName}</strong> makes modern workwear with a traditional soul: block-printed cotton clothes for the workplace and beyond. Rutu (ऋतु) means season. Our clothes are designed for women aged 16 to 50, especially working women, moving easily through seasons and from work to after work. Launching {siteConfig.launchDate} with Farshi salwar suits, with cotton sarees and workwear sarees planned as a future collection.
          </p>
          <Link
            to="/about"
            className="mt-7 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-brand-purple border-b border-brand-gold pb-1 hover:text-brand-purple-hover hover:border-brand-purple transition-colors"
          >
            <span>Read Our Brand Story</span>
            <ArrowRight className="w-3.5 h-3.5 text-brand-gold" />
          </Link>
        </div>

        <div className="pt-12 sm:pt-14">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-8 sm:mb-10">
            <div>
              <p className="text-[11px] uppercase tracking-[0.2em] text-brand-purple font-semibold">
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
            <div className="p-8 rounded-[20px] bg-brand-stone/60 border border-brand-gold/30 text-center text-xs text-brand-charcoal/70">
              Loading verified customer reviews...
            </div>
          ) : recentReviews.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
              {recentReviews.map((review) => (
                <blockquote
                  key={review.id}
                  className="p-6 sm:p-7 rounded-[20px] bg-brand-stone border border-brand-gold/40 flex flex-col justify-between"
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
            <div className="p-8 sm:p-10 rounded-[24px] bg-brand-stone/60 border border-brand-gold/35 text-center space-y-2">
              <p className="font-editorial text-2xl text-brand-charcoal">
                No verified customer reviews published yet
              </p>
              <p className="text-xs sm:text-sm text-brand-charcoal/75 max-w-lg mx-auto">
                Verified customer impressions will appear here as shoppers review their purchases directly on each garment page.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* I. NEWSLETTER & FIRST-ORDER WELCOME OFFER SECTION */}
      <section className="bg-brand-stone/75 border-t border-brand-gold/35">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <div className="relative max-w-3xl mx-auto p-6 sm:p-12 rounded-[28px] bg-brand-purple text-brand-ivory border border-brand-gold/70 text-center shadow-[0_22px_50px_-24px_rgba(50,26,61,0.45)] overflow-hidden">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-2.5 sm:inset-3.5 rounded-[20px] border border-brand-gold/30"
            />
            <div className="relative z-10">
              <p className="text-[11px] uppercase tracking-[0.2em] text-brand-gold font-semibold">
                {siteConfig.brandName} Journal · Welcome Gift
              </p>
              <h2 className="font-editorial text-3xl sm:text-4xl font-medium mt-2 text-balance">
                Enjoy 10% Off Your First Order &amp; Preview New Drops
              </h2>
              <p className="text-sm text-brand-ivory/85 mt-3 max-w-xl mx-auto leading-relaxed">
                Create an account to claim your first-order welcome discount at checkout, or subscribe for seasonal lookbooks and studio releases.
              </p>

              <form
                onSubmit={handleNewsletterSubmit}
                noValidate
                className="mt-7 max-w-lg mx-auto flex flex-col sm:flex-row gap-3"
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
                  className="flex-1 min-w-0 min-h-[44px] px-5 py-3 rounded-full bg-brand-ivory/10 border border-brand-gold/55 text-brand-ivory placeholder:text-brand-ivory/65 text-sm focus:outline-none focus:border-brand-gold"
                />
                <button
                  type="submit"
                  className="min-h-[44px] px-7 py-3 rounded-full bg-brand-gold text-brand-purple text-xs font-semibold uppercase tracking-[0.14em] hover:bg-brand-ivory hover:text-brand-purple transition-colors whitespace-nowrap shrink-0"
                >
                  Subscribe
                </button>
              </form>

              <div className="mt-5">
                <Link
                  to={user ? '/shop' : '/register'}
                  className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-brand-gold hover:text-brand-ivory underline underline-offset-4 transition-colors"
                >
                  <span>{user ? 'Browse Shop & Apply First-Order Offer' : 'Sign Up & Claim 10% Off First Order'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              {newsletterError && (
                <p className="text-xs text-brand-ivory mt-3 underline underline-offset-4">{newsletterError}</p>
              )}

              {newsletterSubmitted && (
                <div className="mt-4 max-w-lg mx-auto p-3.5 rounded-[16px] bg-brand-ivory/10 border border-brand-gold/45 text-xs text-brand-ivory flex items-start gap-2.5 text-left">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-brand-gold" />
                  <span>
                    Email format validated for <strong>{newsletterEmail.trim()}</strong>. Newsletter storage is currently in frontend preview mode and will be activated once a dedicated mailing integration is connected.
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
