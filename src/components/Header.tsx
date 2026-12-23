import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Heart,
  Menu,
  Search,
  ShoppingBag,
  User,
  X,
  ArrowRight,
  ChevronRight,
} from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { siteConfig, formatINR } from '@/src/config/siteConfig';
import { useCart } from '@/src/context/CartContext';
import { useWishlist } from '@/src/context/WishlistContext';
import { useCatalog } from '@/src/context/AdminDemoContext';
import { ProductVisual } from '@/src/components/ProductVisual';

const MEGA_MENU_COLUMNS = [
  {
    title: 'New In',
    to: '/new-arrivals',
    links: [
      { label: 'Latest Arrivals', to: '/new-arrivals' },
      { label: 'Most Wanted', to: '/best-sellers' },
      { label: 'Linen Studio Edit', to: '/shop?collection=linen' },
      { label: 'Festive Craft Edit', to: '/category/kurtis' },
      { label: 'Restocked Favourites', to: '/best-sellers' },
    ],
  },
  {
    title: 'Most Wanted',
    to: '/best-sellers',
    links: [
      { label: 'Best Sellers', to: '/best-sellers' },
      { label: 'Trending Silhouettes', to: '/shop?sort=popular' },
      { label: 'Everyday Staples', to: '/shop' },
      { label: 'Under ₹2,000', to: '/shop?maxPrice=2000' },
    ],
  },
  {
    title: 'Kurtis',
    to: '/category/kurtis',
    links: [
      { label: 'Floral Printed Kurtis', to: '/product/floral-printed-cotton-kurti' },
      { label: 'Anarkali Kurtis', to: '/product/elegant-anarkali-kurti' },
      { label: 'Everyday Straight Kurtis', to: '/product/everyday-straight-kurti' },
      { label: 'Embroidered Festive Kurtis', to: '/product/embroidered-festive-kurti' },
      { label: 'All Kurtis', to: '/category/kurtis' },
    ],
  },
  {
    title: 'Dresses',
    to: '/category/dresses',
    links: [
      { label: 'Black Maxi Dresses', to: '/product/elegant-black-maxi-dress' },
      { label: 'Floral Summer Dresses', to: '/product/floral-summer-dress' },
      { label: 'Casual Midi Dresses', to: '/product/casual-midi-dress' },
      { label: 'All Dresses', to: '/category/dresses' },
    ],
  },
  {
    title: 'Co-ord Sets',
    to: '/category/co-ord-sets',
    links: [
      { label: 'Minimal Beige Linen Sets', to: '/product/minimal-beige-co-ord-set' },
      { label: 'Printed Resort Sets', to: '/product/printed-co-ord-set' },
      { label: 'Tailored Vest Sets', to: '/product/tailored-espresso-vest-set' },
      { label: 'All Co-ord Sets', to: '/category/co-ord-sets' },
    ],
  },
  {
    title: 'Tops',
    to: '/category/tops',
    links: [
      { label: 'Classic White Tops', to: '/product/classic-white-top' },
      { label: 'Black Ribbed Tops', to: '/product/black-ribbed-top' },
      { label: 'Oversized Casual Shirts', to: '/product/oversized-casual-shirt' },
      { label: 'All Tops', to: '/category/tops' },
    ],
  },
  {
    title: 'Bottoms',
    to: '/category/bottoms',
    links: [
      { label: 'Wide Leg Trousers', to: '/product/wide-leg-trousers' },
      { label: 'Straight Fit Pants', to: '/product/straight-fit-pants' },
      { label: 'Cotton Palazzos', to: '/product/cotton-palazzo' },
      { label: 'All Bottoms', to: '/category/bottoms' },
    ],
  },
  {
    title: 'Accessories',
    to: '/category/accessories',
    links: [
      { label: 'Everyday Tote Bags', to: '/product/minimal-everyday-tote-bag' },
      { label: 'Botanical Mul Scarves', to: '/product/handwoven-mul-botanical-scarf' },
      { label: 'All Accessories', to: '/category/accessories' },
    ],
  },
  {
    title: 'Signature Edits',
    to: '/shop',
    links: [
      { label: 'Farshi Suits', to: '/shop?edit=farshi-suits' },
      { label: 'Workwear Sarees', to: '/shop?edit=workwear-sarees' },
      { label: 'Cotton Sarees', to: '/shop?edit=cotton-sarees' },
      { label: 'Kurtis / Fusion', to: '/shop?edit=kurtis-fusion' },
    ],
  },
];

const MEGA_MENU_FEATURES = [
  {
    title: 'Farshi Suits — Launching 1 March 2027',
    subtitle: 'Our initial launch collection for work and after work',
    image: '/src/assets/images/collection_farshi_suits_1797271233205.jpg',
    to: '/shop?edit=farshi-suits',
  },
  {
    title: 'Workwear & Cotton Sarees',
    subtitle: 'Future collection — not yet available',
    image: '/src/assets/images/collection_workwear_sarees_1797271234191.jpg',
    to: '/shop?edit=workwear-sarees',
  },
  {
    title: 'Kurtis / Fusion',
    subtitle: 'Modern workwear with a traditional soul',
    image: '/src/assets/images/collection_kurtis_fusion_1797271234275.jpg',
    to: '/shop?edit=kurtis-fusion',
  },
];

export function Header() {
  const location = useLocation();
  const navigate = useNavigate();
  const { itemCount, openDrawer } = useCart();
  const { wishlistCount } = useWishlist();
  const { products } = useCatalog();

  const [isMegaMenuOpen, setIsMegaMenuOpen] = useState(false);
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const hoverTimeoutRef = useRef<number | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setIsMegaMenuOpen(false);
    setIsMobileDrawerOpen(false);
    setIsSearchOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsMegaMenuOpen(false);
        setIsMobileDrawerOpen(false);
        setIsSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (isSearchOpen) {
      window.setTimeout(() => searchInputRef.current?.focus(), 60);
    }
  }, [isSearchOpen]);

  useEffect(() => {
    if (!isMobileDrawerOpen) return;
    const previousBodyOverflow = document.body.style.overflow;
    const previousHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';

    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setIsMobileDrawerOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      document.body.style.overflow = previousBodyOverflow;
      document.documentElement.style.overflow = previousHtmlOverflow;
    };
  }, [isMobileDrawerOpen]);

  const handleMenuMouseEnter = () => {
    if (hoverTimeoutRef.current) {
      window.clearTimeout(hoverTimeoutRef.current);
      hoverTimeoutRef.current = null;
    }
    if (window.innerWidth >= 1024) {
      setIsMegaMenuOpen(true);
    }
  };

  const handleMenuMouseLeave = () => {
    if (window.innerWidth >= 1024) {
      hoverTimeoutRef.current = window.setTimeout(() => {
        setIsMegaMenuOpen(false);
      }, 180);
    }
  };

  const handleMenuButtonClick = () => {
    setIsSearchOpen(false);
    if (window.innerWidth < 1024) {
      setIsMobileDrawerOpen((prev) => !prev);
      setIsMegaMenuOpen(false);
    } else {
      setIsMegaMenuOpen((prev) => !prev);
    }
  };

  const trimmedQuery = searchQuery.trim().toLowerCase();
  const searchResults = trimmedQuery
    ? products
        .filter(
          (p) =>
            p.name.toLowerCase().includes(trimmedQuery) ||
            p.categoryLabel.toLowerCase().includes(trimmedQuery) ||
            p.sku.toLowerCase().includes(trimmedQuery)
        )
        .slice(0, 5)
    : [];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) {
      navigate('/shop');
    } else {
      navigate(`/shop?q=${encodeURIComponent(searchQuery.trim())}`);
    }
    setIsSearchOpen(false);
  };

  return (
    <>
      {/* Top Announcement Bar */}
      <div className="w-full bg-brand-gold text-brand-purple border-b border-brand-gold-dark/40">
        <div className="max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8 min-h-[34px] py-1.5 flex items-center justify-center text-center">
          <p className="text-[10px] min-[375px]:text-[11px] sm:text-xs tracking-[0.12em] sm:tracking-[0.16em] uppercase font-medium text-brand-purple leading-snug">
            <span className="text-brand-purple" aria-hidden="true">✦</span>{' '}
            <span>
              Complimentary Shipping on Orders {formatINR(siteConfig.shipping.freeShippingThreshold)}+
            </span>
            <span className="hidden sm:inline text-brand-purple mx-2.5" aria-hidden="true">·</span>
            <span className="hidden sm:inline">10% Welcome Gift on Your First Order</span>
            <span className="hidden md:inline text-brand-purple mx-2.5" aria-hidden="true">·</span>
            <span className="hidden md:inline text-brand-purple">{siteConfig.tagline}</span>{' '}
            <span className="text-brand-purple sm:hidden" aria-hidden="true">✦</span>
          </p>
        </div>
      </div>

      <header
        className="sticky top-0 z-40 w-full bg-brand-ivory/98 backdrop-blur-sm border-b border-brand-gold-dark/30 shadow-[0_6px_20px_-14px_rgba(50,26,61,0.16)]"
        onMouseLeave={handleMenuMouseLeave}
      >
        <div className="max-w-[1440px] mx-auto px-1 min-[360px]:px-2 min-[414px]:px-2.5 sm:px-6 lg:px-8 h-14 sm:h-16 lg:h-[70px] grid grid-cols-[1fr_auto_1fr] items-center gap-0.5 min-[360px]:gap-1 sm:gap-3">
          {/* Left: Hamburger Menu Icon */}
          <div className="flex items-center justify-start min-w-0">
            <button
              type="button"
              onClick={handleMenuButtonClick}
              onMouseEnter={handleMenuMouseEnter}
              aria-expanded={isMegaMenuOpen || isMobileDrawerOpen}
              aria-label={isMegaMenuOpen || isMobileDrawerOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="inline-flex items-center justify-center w-8 h-9 min-[360px]:w-9 sm:w-10 sm:h-10 rounded-full text-brand-charcoal hover:text-brand-purple hover:bg-brand-stone/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-purple/40 transition-colors shrink-0"
            >
              {isMegaMenuOpen || isMobileDrawerOpen ? (
                <X className="w-5 h-5 sm:w-[22px] sm:h-[22px]" strokeWidth={1.6} />
              ) : (
                <Menu className="w-5 h-5 sm:w-[22px] sm:h-[22px]" strokeWidth={1.6} />
              )}
            </button>
          </div>

          {/* Centre: Mathematically Centred Official HOUSE OF RUTU Horizontal Logo */}
          <Link
            to="/"
            aria-label={`${siteConfig.brandName} — ${siteConfig.tagline}`}
            className="justify-self-center inline-flex items-center justify-center max-w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-purple/40 rounded-lg"
          >
            <img
              src="/assets/brand/house-of-rutu-horizontal-logo.svg"
              alt={siteConfig.brandName}
              width={233}
              height={69}
              decoding="async"
              className="h-[26px] min-[360px]:h-[31px] min-[375px]:h-[34px] min-[414px]:h-[36px] min-[440px]:h-[38px] sm:h-[42px] lg:h-[46px] w-auto max-w-full object-contain block select-none"
            />
          </Link>

          {/* Right: Search, Account, Wishlist and Cart Icons */}
          <div className="flex items-center justify-end gap-0 min-[480px]:gap-0.5 sm:gap-1.5 min-w-0">
            <button
              type="button"
              onClick={() => {
                setIsSearchOpen((prev) => !prev);
                setIsMegaMenuOpen(false);
                setIsMobileDrawerOpen(false);
              }}
              aria-label="Search products"
              className="w-[27px] h-9 min-[360px]:w-7 min-[414px]:w-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-brand-charcoal hover:text-brand-purple hover:bg-brand-stone/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-purple/40 transition-colors shrink-0"
            >
              <Search className="w-[16px] h-[16px] min-[360px]:w-[17px] min-[360px]:h-[17px] sm:w-[19px] sm:h-[19px]" strokeWidth={1.6} />
            </button>

            <Link
              to="/account"
              aria-label="Customer account"
              className="w-[27px] h-9 min-[360px]:w-7 min-[414px]:w-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-brand-charcoal hover:text-brand-purple hover:bg-brand-stone/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-purple/40 transition-colors shrink-0"
            >
              <User className="w-[16px] h-[16px] min-[360px]:w-[17px] min-[360px]:h-[17px] sm:w-[19px] sm:h-[19px]" strokeWidth={1.6} />
            </Link>

            <Link
              to="/wishlist"
              aria-label={`Wishlist (${wishlistCount} saved items)`}
              className="relative w-[27px] h-9 min-[360px]:w-7 min-[414px]:w-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-brand-charcoal hover:text-brand-purple hover:bg-brand-stone/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-purple/40 transition-colors shrink-0"
            >
              <Heart className="w-[16px] h-[16px] min-[360px]:w-[17px] min-[360px]:h-[17px] sm:w-[19px] sm:h-[19px]" strokeWidth={1.6} />
              {wishlistCount > 0 && (
                <span className="absolute top-0.5 -right-0.5 min-w-[14px] h-[14px] sm:top-1 sm:right-0.5 sm:min-w-[16px] sm:h-4 px-0.5 sm:px-1 rounded-full bg-brand-purple text-brand-ivory text-[9px] sm:text-[10px] font-semibold flex items-center justify-center tabular-nums leading-none">
                  {wishlistCount}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={() => {
                setIsMobileDrawerOpen(false);
                setIsMegaMenuOpen(false);
                setIsSearchOpen(false);
                openDrawer();
              }}
              aria-label={`Shopping cart with ${itemCount} items`}
              className="relative w-[27px] h-9 min-[360px]:w-7 min-[414px]:w-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-brand-charcoal hover:text-brand-purple hover:bg-brand-stone/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-purple/40 transition-colors shrink-0"
            >
              <ShoppingBag className="w-[16px] h-[16px] min-[360px]:w-[17px] min-[360px]:h-[17px] sm:w-[19px] sm:h-[19px]" strokeWidth={1.6} />
              <span className="absolute top-0.5 -right-0.5 min-w-[14px] h-[14px] sm:top-1 sm:right-0.5 sm:min-w-[16px] sm:h-4 px-0.5 sm:px-1 rounded-full bg-brand-purple text-brand-ivory text-[9px] sm:text-[10px] font-semibold flex items-center justify-center tabular-nums leading-none">
                {itemCount}
              </span>
            </button>
          </div>
        </div>

      {/* Desktop Full-Width Mega Menu */}
      {isMegaMenuOpen && (
        <div
          onMouseEnter={handleMenuMouseEnter}
          onMouseLeave={handleMenuMouseLeave}
          className="hidden lg:block absolute left-0 right-0 top-14 sm:top-16 lg:top-[70px] bg-brand-ivory border-b border-brand-stone rounded-b-[24px] overflow-hidden shadow-[0_24px_48px_-12px_rgba(41,35,33,0.16)] z-50"
        >
          <div className="max-w-[1440px] mx-auto px-8 py-8">
            <div className="grid grid-cols-5 xl:grid-cols-9 gap-6 pb-8 border-b border-brand-stone">
              {MEGA_MENU_COLUMNS.map((col) => (
                <div key={col.title} className="space-y-3">
                  <Link
                    to={col.to}
                    className="block font-editorial text-[15px] font-semibold tracking-[0.03em] text-brand-purple hover:text-brand-charcoal"
                  >
                    {col.title}
                  </Link>
                  <ul className="space-y-2">
                    {col.links.map((link) => (
                      <li key={link.label}>
                        <Link
                          to={link.to}
                          className="text-[13px] text-brand-charcoal/80 hover:text-brand-purple transition-colors block"
                        >
                          {link.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            {/* 3 Editorial Collection Imagery Panels */}
            <div className="pt-6 grid grid-cols-3 gap-6">
              {MEGA_MENU_FEATURES.map((feat) => (
                <Link
                  key={feat.title}
                  to={feat.to}
                  className="group relative h-36 rounded-[18px] overflow-hidden bg-brand-stone border border-brand-gold/30 flex items-end"
                >
                  <img
                    src={feat.image}
                    alt={feat.title}
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.04]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-brand-charcoal/80 via-brand-charcoal/25 to-transparent" />
                  <div className="relative z-10 p-4 w-full flex items-end justify-between text-brand-ivory">
                    <div>
                      <p className="text-sm font-medium">{feat.title}</p>
                      <p className="text-xs text-brand-ivory/80">{feat.subtitle}</p>
                    </div>
                    <ArrowRight className="w-4 h-4 shrink-0 text-brand-gold transition-transform group-hover:translate-x-1" />
                  </div>
                </Link>
              ))}
            </div>

            <div className="pt-5 mt-2 border-t border-brand-stone flex items-center justify-between gap-4 text-xs font-medium text-brand-charcoal/85">
              <div className="flex items-center gap-6">
                <Link to="/shop" className="hover:text-brand-purple transition-colors">
                  Shop All
                </Link>
                <Link to="/account" className="inline-flex items-center gap-1.5 hover:text-brand-purple transition-colors">
                  <User className="w-3.5 h-3.5 text-brand-purple" />
                  <span>My Account</span>
                </Link>
                <Link to="/wishlist" className="hover:text-brand-purple transition-colors">
                  Wishlist ({wishlistCount})
                </Link>
                <Link to="/size-guide" className="hover:text-brand-purple transition-colors">
                  Size Guide
                </Link>
              </div>
              <Link to="/contact-us" className="hover:text-brand-purple transition-colors">
                Contact Us
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Search Overlay */}
      {isSearchOpen && (
        <div className="absolute left-0 right-0 top-14 sm:top-16 lg:top-[70px] bg-brand-ivory border-b border-brand-stone rounded-b-[24px] shadow-[0_20px_40px_-15px_rgba(41,35,33,0.16)] z-50 max-h-[80vh] overflow-y-auto">
          <div className="max-w-[960px] mx-auto px-4 sm:px-6 py-5 sm:py-6">
            <form
              onSubmit={handleSearchSubmit}
              className="flex items-center gap-2 sm:gap-3 rounded-full bg-brand-stone/45 border border-brand-purple/40 focus-within:border-brand-purple px-3.5 sm:px-5 py-1.5"
            >
              <Search className="w-4 h-4 sm:w-5 sm:h-5 text-brand-purple shrink-0" />
              <input
                ref={searchInputRef}
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search kurtis, linen co-ords, dresses..."
                className="flex-1 min-w-0 bg-transparent text-sm sm:text-base text-brand-charcoal placeholder:text-brand-charcoal/50 focus:outline-none py-1.5"
              />
              <button
                type="submit"
                className="px-4 sm:px-5 py-2 rounded-full bg-brand-purple text-brand-ivory text-xs font-medium whitespace-nowrap shrink-0 hover:bg-brand-purple-hover transition-colors"
              >
                Search
              </button>
              <button
                type="button"
                onClick={() => setIsSearchOpen(false)}
                aria-label="Close search"
                className="w-9 h-9 rounded-full flex items-center justify-center text-brand-charcoal/70 hover:text-brand-purple hover:bg-brand-ivory transition-colors shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </form>

            {trimmedQuery && (
              <div className="pt-5">
                {searchResults.length > 0 ? (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs text-brand-charcoal/70">
                      <span>Quick matches for &ldquo;{searchQuery.trim()}&rdquo;</span>
                      <Link
                        to={`/shop?q=${encodeURIComponent(searchQuery.trim())}`}
                        className="font-medium text-brand-purple underline underline-offset-4"
                      >
                        View all results
                      </Link>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                      {searchResults.map((p) => (
                        <Link
                          key={p.id}
                          to={`/product/${p.slug}`}
                          className="flex items-center gap-3 p-2.5 rounded-[14px] hover:bg-brand-stone/70 border border-transparent hover:border-brand-gold/50 transition-colors"
                        >
                          <div className="w-12 h-16 shrink-0 rounded-[10px] overflow-hidden bg-brand-stone">
                            <ProductVisual
                              name={p.name}
                              primaryImage={p.primaryImage}
                              silhouette={p.silhouette}
                              patternType={p.patternType}
                              accentHex={p.accentHex}
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs text-brand-charcoal/65">{p.categoryLabel}</p>
                            <p className="font-editorial text-[15px] font-medium text-brand-charcoal truncate">{p.name}</p>
                            <p className="font-editorial text-[15px] font-semibold tabular-nums text-brand-purple mt-0.5">
                              {formatINR(p.price)}
                            </p>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-brand-charcoal/70">
                    No items matched &ldquo;{searchQuery.trim()}&rdquo;. Try searching for Kurtis, Dresses, Linen, or Trousers.
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Mobile Slide-Out Navigation Drawer (Portaled to document.body to escape header backdrop-blur containing block & z-40 stacking context) */}
      {isMobileDrawerOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] lg:hidden flex"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation menu"
          >
            <div
              className="fixed inset-0 bg-brand-charcoal/60"
              onClick={() => setIsMobileDrawerOpen(false)}
              aria-hidden="true"
            />
            <aside
              aria-label="Mobile navigation"
              className="relative z-10 w-[50vw] max-w-[240px] h-[100dvh] max-h-screen bg-brand-ivory text-brand-charcoal border-r border-brand-gold/50 rounded-r-[24px] overflow-y-auto overflow-x-hidden overscroll-contain flex flex-col justify-between shadow-2xl"
            >
              <div className="min-w-0">
                <div className="flex items-start justify-between gap-2 px-3 py-3.5 sm:px-4 sm:py-4 bg-brand-purple text-brand-ivory border-b border-brand-gold/60 rounded-tr-[24px]">
                  <div className="min-w-0 flex-1">
                    <Link
                      to="/"
                      onClick={() => setIsMobileDrawerOpen(false)}
                      className="font-editorial text-[13px] min-[375px]:text-[15px] sm:text-base font-semibold tracking-[0.04em] sm:tracking-[0.06em] leading-tight text-brand-ivory uppercase block break-words"
                    >
                      {siteConfig.brandName}
                    </Link>
                    <p className="text-[9px] min-[375px]:text-[10px] uppercase tracking-[0.1em] sm:tracking-[0.14em] leading-snug text-brand-gold mt-0.5 break-words">
                      {siteConfig.tagline}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsMobileDrawerOpen(false)}
                    aria-label="Close mobile menu"
                    className="w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center text-brand-ivory hover:text-brand-gold hover:bg-brand-ivory/10 transition-colors shrink-0 -mr-1"
                  >
                    <X className="w-4 h-4 sm:w-5 sm:h-5" />
                  </button>
                </div>

                <div className="px-3 sm:px-4">
                  <nav
                    aria-label="Mobile category links"
                    className="py-2.5 divide-y divide-brand-stone"
                  >
                    {[
                      { label: 'Home', to: '/' },
                      { label: 'New Arrivals', to: '/new-arrivals' },
                      { label: 'Best Sellers', to: '/best-sellers' },
                      { label: 'Shop All', to: '/shop' },
                      { label: 'Farshi Suits', to: '/shop?edit=farshi-suits' },
                      { label: 'Workwear Sarees', to: '/shop?edit=workwear-sarees' },
                      { label: 'Cotton Sarees', to: '/shop?edit=cotton-sarees' },
                      { label: 'Kurtis / Fusion', to: '/shop?edit=kurtis-fusion' },
                      { label: 'Kurtis', to: '/category/kurtis' },
                      { label: 'Dresses', to: '/category/dresses' },
                      { label: 'Co-ord Sets', to: '/category/co-ord-sets' },
                      { label: 'Tops', to: '/category/tops' },
                      { label: 'Bottoms', to: '/category/bottoms' },
                      { label: 'Accessories', to: '/category/accessories' },
                    ].map((link) => (
                      <Link
                        key={link.to}
                        to={link.to}
                        onClick={() => setIsMobileDrawerOpen(false)}
                        className="flex items-center justify-between gap-2 py-2.5 sm:py-3 font-editorial text-[16px] sm:text-[17px] font-medium text-brand-charcoal hover:text-brand-purple transition-colors min-w-0"
                      >
                        <span className="leading-snug break-words min-w-0">{link.label}</span>
                        <ChevronRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-brand-gold shrink-0" />
                      </Link>
                    ))}
                  </nav>

                  <div className="pt-3 pb-2 border-t border-brand-stone space-y-0.5 text-[13px] sm:text-sm text-brand-charcoal/80">
                    <Link
                      to="/wishlist"
                      onClick={() => setIsMobileDrawerOpen(false)}
                      className="block py-1.5 hover:text-brand-purple"
                    >
                      Wishlist ({wishlistCount})
                    </Link>
                    <Link
                      to="/cart"
                      onClick={() => setIsMobileDrawerOpen(false)}
                      className="block py-1.5 hover:text-brand-purple"
                    >
                      Shopping Cart ({itemCount})
                    </Link>
                    <Link
                      to="/account"
                      onClick={() => setIsMobileDrawerOpen(false)}
                      className="block py-1.5 hover:text-brand-purple"
                    >
                      My Account
                    </Link>
                    <Link
                      to="/size-guide"
                      onClick={() => setIsMobileDrawerOpen(false)}
                      className="block py-1.5 hover:text-brand-purple"
                    >
                      Size Guide
                    </Link>
                    <Link
                      to="/about"
                      onClick={() => setIsMobileDrawerOpen(false)}
                      className="block py-1.5 hover:text-brand-purple"
                    >
                      About Us
                    </Link>
                    <Link
                      to="/contact"
                      onClick={() => setIsMobileDrawerOpen(false)}
                      className="block py-1.5 hover:text-brand-purple"
                    >
                      Contact Us
                    </Link>
                  </div>
                </div>
              </div>

              <div className="mx-2.5 sm:mx-3 mb-3 mt-2 px-3 py-3 rounded-[16px] bg-brand-stone/80 border border-brand-gold/35 text-[11px] sm:text-xs text-brand-charcoal/80 space-y-1 min-w-0">
                <p className="font-semibold text-brand-purple">Customer Care</p>
                <p className="break-words">WhatsApp: {siteConfig.whatsapp.displayNumber}</p>
                <p className="break-words">
                  Email:{' '}
                  <a
                    href={`mailto:${siteConfig.contact.supportEmail}`}
                    className="text-brand-purple underline underline-offset-2 font-medium break-all"
                  >
                    {siteConfig.contact.supportEmail}
                  </a>
                </p>
              </div>
            </aside>
          </div>,
          document.body
        )}
      </header>
    </>
  );
}
