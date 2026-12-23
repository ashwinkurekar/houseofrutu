import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Heart,
  Maximize2,
  MessageCircle,
  Minus,
  Plus,
  Ruler,
  ShoppingBag,
  Star,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { PageMeta } from '@/src/components/PageMeta';
import { ProductCard } from '@/src/components/ProductCard';
import { ProductVisual } from '@/src/components/ProductVisual';
import { formatINR, siteConfig } from '@/src/config/siteConfig';
import { useCatalog } from '@/src/context/AdminDemoContext';
import { useAuth } from '@/src/context/AuthContext';
import { useCart } from '@/src/context/CartContext';
import { useWishlist } from '@/src/context/WishlistContext';
import { getProductBySlug, getRelatedProducts } from '@/src/data/products';
import {
  fetchProductReviews,
  submitProductReview,
} from '@/src/services/storefrontService';
import { buildProductEnquiryWhatsAppUrl } from '@/src/services/whatsappService';
import { ProductColorOption, ProductReviewRecord } from '@/src/types/store';

interface GallerySlide {
  id: string;
  label: string;
  imageUrl?: string;
  mode: 'primary' | 'detail' | 'fabric';
}

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { products } = useCatalog();
  const { user, profile } = useAuth();
  const { addToCart, closeDrawer } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();

  const product = slug ? getProductBySlug(products, slug) : undefined;

  const [activeSlideIndex, setActiveSlideIndex] = useState<number>(0);
  const [inlineZoomed, setInlineZoomed] = useState<boolean>(false);
  const [zoomOrigin, setZoomOrigin] = useState<{ x: number; y: number }>({
    x: 50,
    y: 35,
  });
  const [lightboxOpen, setLightboxOpen] = useState<boolean>(false);

  const [selectedSize, setSelectedSize] = useState<string>('');
  const [selectedColor, setSelectedColor] = useState<ProductColorOption | null>(null);
  const [quantity, setQuantity] = useState<number>(1);
  const [validationError, setValidationError] = useState<string>('');
  const [addedFeedback, setAddedFeedback] = useState<boolean>(false);
  const [sizeGuideOpen, setSizeGuideOpen] = useState<boolean>(false);

  // Genuine customer reviews state
  const [reviews, setReviews] = useState<ProductReviewRecord[]>([]);
  const [reviewsTablesReady, setReviewsTablesReady] = useState<boolean>(true);
  const [loadingReviews, setLoadingReviews] = useState<boolean>(false);
  const [reviewRating, setReviewRating] = useState<number>(5);
  const [reviewTitle, setReviewTitle] = useState<string>('');
  const [reviewComment, setReviewComment] = useState<string>('');
  const [reviewNotice, setReviewNotice] = useState<string>('');
  const [reviewError, setReviewError] = useState<string>('');
  const [submittingReview, setSubmittingReview] = useState<boolean>(false);

  useEffect(() => {
    setActiveSlideIndex(0);
    setInlineZoomed(false);
    setLightboxOpen(false);
    setSelectedSize('');
    setSelectedColor(null);
    setQuantity(1);
    setValidationError('');
    setAddedFeedback(false);
    setReviewNotice('');
    setReviewError('');
  }, [slug]);

  useEffect(() => {
    if (!product) {
      setReviews([]);
      return;
    }
    let active = true;
    setLoadingReviews(true);
    fetchProductReviews(product.id)
      .then(({ reviews: list, tablesReady }) => {
        if (!active) return;
        setReviews(list);
        setReviewsTablesReady(tablesReady);
      })
      .catch(() => {
        if (!active) return;
        setReviews([]);
        setReviewsTablesReady(false);
      })
      .finally(() => {
        if (active) setLoadingReviews(false);
      });

    return () => {
      active = false;
    };
  }, [product?.id]);

  const gallerySlides: GallerySlide[] = useMemo(() => {
    if (!product) return [];
    const uniquePhotos = Array.from(
      new Set(
        [product.primaryImage, ...(product.imageUrls ?? [])]
          .map((u) => u?.trim())
          .filter((u): u is string => Boolean(u))
      )
    );

    if (uniquePhotos.length > 1) {
      return [
        ...uniquePhotos.map((url, idx) => ({
          id: `photo-${idx}`,
          label: idx === 0 ? 'Primary View' : `View ${idx + 1}`,
          imageUrl: url,
          mode: 'primary' as const,
        })),
        {
          id: 'fabric-swatch',
          label: 'Textile & Shade',
          mode: 'fabric' as const,
        },
      ];
    }

    return [
      {
        id: 'primary',
        label: 'Primary View',
        imageUrl: uniquePhotos[0],
        mode: 'primary',
      },
      {
        id: 'detail',
        label: 'Silhouette & Detail',
        imageUrl: uniquePhotos[0],
        mode: 'detail',
      },
      {
        id: 'fabric',
        label: 'Textile & Shade',
        mode: 'fabric',
      },
    ];
  }, [product]);

  if (!product) {
    return (
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center">
        <PageMeta title={`Product Not Found — ${siteConfig.brandName}`} />
        <h1 className="font-editorial text-4xl text-brand-charcoal">Piece Not Found</h1>
        <p className="text-sm text-brand-charcoal/70 mt-3">
          The silhouette you are looking for may have moved or been archived.
        </p>
        <Link
          to="/shop"
          className="mt-8 inline-block px-8 py-3.5 rounded-full bg-brand-purple text-brand-ivory text-xs font-semibold uppercase tracking-[0.14em] hover:bg-brand-purple-hover transition-colors"
        >
          Explore Shop All
        </Link>
      </div>
    );
  }

  const activeSlide = gallerySlides[activeSlideIndex] ?? gallerySlides[0];
  const wishlisted = isWishlisted(product.id);
  const related = getRelatedProducts(products, product, 4);

  const selectedSizeStock =
    selectedSize && product.sizeInventory
      ? product.sizeInventory[selectedSize]
      : undefined;
  const effectiveAvailableStock =
    typeof selectedSizeStock === 'number' ? selectedSizeStock : product.stockCount;
  const isSelectedSizeOutOfStock =
    product.stockCount <= 0 ||
    (typeof selectedSizeStock === 'number' && selectedSizeStock <= 0);

  const averageReviewRating =
    reviews.length > 0
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
      : 0;

  const validateSelections = (): boolean => {
    if (!selectedSize && !selectedColor) {
      setValidationError('Please select both a size and a colour before continuing.');
      return false;
    }
    if (!selectedSize) {
      setValidationError('Please select a size before continuing.');
      return false;
    }
    if (!selectedColor) {
      setValidationError('Please select a colour shade before continuing.');
      return false;
    }
    if (isSelectedSizeOutOfStock) {
      setValidationError(
        `Size ${selectedSize} is currently out of stock. Please choose another size or enquire via WhatsApp.`
      );
      return false;
    }
    setValidationError('');
    return true;
  };

  const handleAddToCart = () => {
    if (!validateSelections() || !selectedColor) return;
    addToCart(product, selectedSize, selectedColor, quantity);
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 2200);
  };

  const handleBuyNowCheckout = () => {
    if (!validateSelections() || !selectedColor) return;
    addToCart(product, selectedSize, selectedColor, quantity);
    closeDrawer();
    navigate('/checkout');
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setReviewError('');
    setReviewNotice('');

    if (!user) {
      setReviewError('Please sign in to submit a product review.');
      return;
    }
    if (reviewComment.trim().length < 10) {
      setReviewError('Please write at least 10 characters describing your fit or fabric experience.');
      return;
    }

    setSubmittingReview(true);
    const { error, missingTable } = await submitProductReview({
      productId: product.id,
      userId: user.id,
      reviewerName:
        profile?.fullName?.trim() ||
        user.email?.split('@')[0] ||
        'Verified Customer',
      rating: reviewRating,
      title: reviewTitle,
      comment: reviewComment,
    });
    setSubmittingReview(false);

    if (error) {
      setReviewError(
        missingTable
          ? 'Customer reviews require creating the product_reviews table in Supabase first. No review was saved.'
          : error
      );
      return;
    }

    setReviewTitle('');
    setReviewComment('');
    setReviewRating(5);
    setReviewNotice(
      'Thank you! Your review has been submitted and awaits studio approval before appearing publicly.'
    );
  };

  const enquiryUrl = buildProductEnquiryWhatsAppUrl({
    product,
    selectedSize: selectedSize || undefined,
    selectedColorName: selectedColor?.name,
  });

  const handleMainImageMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!inlineZoomed) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    setZoomOrigin({ x, y });
  };

  return (
    <div className="bg-brand-ivory">
      <PageMeta
        title={`${product.name} — ${siteConfig.brandName}`}
        description={product.description}
      />

      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-5 text-xs text-brand-charcoal/65 flex flex-wrap items-center gap-2"
      >
        <Link to="/" className="hover:text-brand-purple">
          Home
        </Link>
        <span aria-hidden="true">/</span>
        <Link to={`/category/${product.category}`} className="hover:text-brand-purple">
          {product.categoryLabel}
        </Link>
        <span aria-hidden="true">/</span>
        <span className="text-brand-purple font-medium">{product.name}</span>
      </nav>

      {/* Main Product Module */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pb-12 sm:pb-16 lg:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-14 items-start">
          {/* Left: Multi-Image Gallery + Zoom */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-[88px_1fr] gap-3 sm:gap-4 min-w-0">
            <div className="order-2 sm:order-1 grid grid-cols-4 sm:grid-cols-1 gap-2.5 sm:gap-3">
              {gallerySlides.map((slide, idx) => (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => {
                    setActiveSlideIndex(idx);
                    setInlineZoomed(false);
                  }}
                  aria-label={`View ${slide.label}`}
                  className={`aspect-[3/4] rounded-[12px] overflow-hidden border transition-colors ${
                    activeSlideIndex === idx
                      ? 'border-brand-gold ring-1 ring-brand-gold'
                      : 'border-brand-stone hover:border-brand-gold/60'
                  }`}
                >
                  <ProductVisual
                    name={product.name}
                    primaryImage={slide.imageUrl}
                    imageFocalPosition={product.imageFocalPosition}
                    silhouette={product.silhouette}
                    patternType={product.patternType}
                    accentHex={selectedColor?.hex ?? product.accentHex}
                    fabricLabel={product.fabric}
                    colorName={selectedColor?.name ?? product.colors[0]?.name}
                    mode={slide.mode}
                  />
                </button>
              ))}
            </div>

            <div className="order-1 sm:order-2 relative aspect-[3/4] w-full rounded-[20px] overflow-hidden bg-brand-stone border border-brand-gold/30">
              <div
                onClick={() => {
                  if (activeSlide?.mode !== 'fabric') {
                    setInlineZoomed((z) => !z);
                  }
                }}
                onMouseMove={handleMainImageMouseMove}
                onMouseLeave={() => setInlineZoomed(false)}
                className={`w-full h-full ${
                  activeSlide?.mode !== 'fabric'
                    ? inlineZoomed
                      ? 'cursor-zoom-out'
                      : 'cursor-zoom-in'
                    : ''
                }`}
              >
                <div
                  className="w-full h-full transition-transform duration-200 ease-out"
                  style={
                    inlineZoomed
                      ? {
                          transform: 'scale(1.85)',
                          transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                        }
                      : undefined
                  }
                >
                  <ProductVisual
                    name={product.name}
                    primaryImage={activeSlide?.imageUrl}
                    imageFocalPosition={product.imageFocalPosition}
                    silhouette={product.silhouette}
                    patternType={product.patternType}
                    accentHex={selectedColor?.hex ?? product.accentHex}
                    fabricLabel={product.fabric}
                    colorName={selectedColor?.name ?? product.colors[0]?.name}
                    mode={activeSlide?.mode ?? 'primary'}
                  />
                </div>
              </div>

              {/* Gallery Zoom & Lightbox Controls */}
              <div className="absolute bottom-3 right-3 z-10 flex items-center gap-2">
                {activeSlide?.mode !== 'fabric' && (
                  <button
                    type="button"
                    onClick={() => setInlineZoomed((z) => !z)}
                    aria-label={inlineZoomed ? 'Zoom out image' : 'Zoom in image'}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-brand-ivory/95 border border-brand-gold/50 text-[11px] font-medium text-brand-charcoal hover:border-brand-purple hover:text-brand-purple shadow-xs"
                  >
                    {inlineZoomed ? (
                      <>
                        <ZoomOut className="w-3.5 h-3.5" />
                        <span>Reset</span>
                      </>
                    ) : (
                      <>
                        <ZoomIn className="w-3.5 h-3.5" />
                        <span>Zoom</span>
                      </>
                    )}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  aria-label="Open fullscreen product gallery"
                  className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-brand-ivory/95 border border-brand-gold/50 text-brand-charcoal hover:border-brand-purple hover:text-brand-purple shadow-xs"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Right: Purchase Module */}
          <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-5 sm:space-y-6 min-w-0">
            <div>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-brand-charcoal/70">
                <span className="uppercase tracking-[0.14em] text-brand-purple font-medium">
                  {product.categoryLabel}
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">SKU: {product.sku}</span>
                <span aria-hidden="true">·</span>
                <span
                  className={
                    isSelectedSizeOutOfStock
                      ? 'text-brand-purple font-semibold'
                      : product.stockStatus === 'In Stock'
                        ? 'text-[#3C6E47] font-medium'
                        : 'text-brand-purple font-medium'
                  }
                >
                  {isSelectedSizeOutOfStock
                    ? `Out of Stock${selectedSize ? ` (${selectedSize})` : ''}`
                    : `${product.stockStatus} (${effectiveAvailableStock} available)`}
                </span>
              </div>

              <h1 className="font-editorial text-3xl sm:text-4xl font-medium text-brand-charcoal mt-2">
                {product.name}
              </h1>

              {/* Genuine Rating Display (only shown when verified reviews exist) */}
              <div className="flex items-center gap-2 mt-2.5 text-xs text-brand-charcoal/75">
                {reviews.length > 0 ? (
                  <>
                    <span className="inline-flex items-center gap-1 font-semibold text-brand-charcoal">
                      <Star className="w-3.5 h-3.5 fill-brand-gold text-brand-gold" />
                      {averageReviewRating.toFixed(1)}
                    </span>
                    <a
                      href="#customer-reviews"
                      className="underline underline-offset-4 hover:text-brand-purple"
                    >
                      ({reviews.length} {reviews.length === 1 ? 'review' : 'reviews'})
                    </a>
                  </>
                ) : (
                  <a
                    href="#customer-reviews"
                    className="text-brand-charcoal/65 hover:text-brand-purple underline underline-offset-4"
                  >
                    Be the first to review this piece
                  </a>
                )}
              </div>

              {/* Price & MRP */}
              <div className="mt-4 flex flex-wrap items-baseline gap-2.5 sm:gap-3 tabular-nums">
                <span className="font-editorial text-2xl sm:text-[28px] font-semibold text-brand-purple">
                  {formatINR(product.price)}
                </span>
                {product.originalPrice && product.originalPrice > product.price && (
                  <>
                    <span className="font-editorial text-base sm:text-lg text-brand-charcoal/50 line-through">
                      MRP {formatINR(product.originalPrice)}
                    </span>
                    {product.discountPercent && (
                      <span className="px-2.5 py-0.5 rounded-full bg-brand-mustard text-brand-purple text-[11px] font-semibold uppercase tracking-[0.08em]">
                        Save {product.discountPercent}%
                      </span>
                    )}
                  </>
                )}
              </div>
              <p className="text-[11px] text-brand-charcoal/70 mt-1">
                Prices in INR · Free shipping on orders {formatINR(siteConfig.shipping.freeShippingThreshold)}+ (
                {formatINR(siteConfig.shipping.standardShippingFee)} below {formatINR(siteConfig.shipping.freeShippingThreshold)})
              </p>
            </div>

            {product.description && (
              <p className="text-sm text-brand-charcoal/85 leading-relaxed border-t border-brand-stone pt-5">
                {product.description}
              </p>
            )}

            {/* Colour Selector */}
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-purple">
                  Select Colour:{' '}
                  <span className="font-normal normal-case tracking-normal text-brand-charcoal/75">
                    {selectedColor ? selectedColor.name : 'Choose a shade'}
                  </span>
                </span>
              </div>
              <div className="flex flex-wrap gap-2.5 sm:gap-3">
                {product.colors.map((col) => {
                  const active = selectedColor?.name === col.name;
                  return (
                    <button
                      key={col.name}
                      type="button"
                      onClick={() => {
                        setSelectedColor(col);
                        setValidationError('');
                      }}
                      className={`inline-flex items-center gap-2.5 px-4 py-2 min-h-[42px] rounded-full border text-xs transition-colors ${
                        active
                          ? 'border-brand-gold ring-1 ring-brand-gold bg-brand-stone font-semibold text-brand-charcoal'
                          : 'border-brand-charcoal/20 text-brand-charcoal/80 hover:border-brand-purple'
                      }`}
                    >
                      <span
                        className="w-4 h-4 rounded-full border border-brand-charcoal/25 shrink-0"
                        style={{ backgroundColor: col.hex }}
                      />
                      <span>{col.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Size Selector + Size Guide */}
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                <span className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-purple">
                  Select Size:{' '}
                  <span className="font-normal normal-case tracking-normal text-brand-charcoal/75">
                    {selectedSize || 'Choose a size'}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => setSizeGuideOpen(true)}
                  className="inline-flex items-center gap-1.5 text-xs text-brand-purple underline underline-offset-4 hover:text-brand-charcoal"
                >
                  <Ruler className="w-3.5 h-3.5 text-brand-gold" />
                  <span>Size Guide</span>
                </button>
              </div>
              <div className="flex flex-wrap gap-2 sm:gap-2.5">
                {product.sizes.map((size) => {
                  const active = selectedSize === size;
                  const sizeQty = product.sizeInventory?.[size];
                  const sizeOut = typeof sizeQty === 'number' && sizeQty <= 0;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => {
                        setSelectedSize(size);
                        setValidationError('');
                      }}
                      className={`min-w-[48px] min-h-[42px] px-4 py-2 rounded-full border text-xs font-medium transition-colors ${
                        active
                          ? 'border-brand-purple bg-brand-purple text-brand-ivory ring-1 ring-brand-gold/50'
                          : sizeOut
                            ? 'border-brand-charcoal/15 text-brand-charcoal/40 line-through'
                            : 'border-brand-charcoal/20 text-brand-charcoal hover:border-brand-purple'
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
              {product.sizeMeasurements && (
                <p className="text-xs text-brand-charcoal/75 mt-2">
                  <strong className="text-brand-charcoal">Garment Measurements:</strong>{' '}
                  {product.sizeMeasurements}
                </p>
              )}
            </div>

            {/* Quantity */}
            <div className="flex items-center gap-4">
              <span className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-purple">
                Quantity
              </span>
              <div className="inline-flex items-center rounded-full border border-brand-charcoal/20 bg-brand-stone/35 overflow-hidden">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-brand-stone transition-colors"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-10 text-center text-sm font-medium tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((q) =>
                      Math.min(Math.max(1, Math.min(10, effectiveAvailableStock || 10)), q + 1)
                    )
                  }
                  aria-label="Increase quantity"
                  className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-brand-stone transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Validation Message */}
            {validationError && (
              <div
                role="alert"
                className="p-3.5 rounded-[14px] bg-brand-purple/8 border border-brand-purple/40 text-xs font-medium text-brand-purple"
              >
                {validationError}
              </div>
            )}

            {/* Action Buttons: Website Cart & Checkout + WhatsApp Enquiry Support */}
            <div className="space-y-3 pt-1">
              <div className="flex gap-2.5 sm:gap-3">
                <button
                  type="button"
                  onClick={handleAddToCart}
                  className="flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 py-3.5 sm:py-4 px-5 sm:px-6 rounded-full bg-brand-purple text-brand-ivory text-xs font-semibold uppercase tracking-[0.12em] sm:tracking-[0.14em] hover:bg-brand-purple-hover transition-colors"
                >
                  {addedFeedback ? (
                    <>
                      <Check className="w-4 h-4 shrink-0 text-brand-gold" />
                      <span>Added to Bag</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="w-4 h-4 shrink-0 text-brand-gold" />
                      <span>Add to Cart</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => toggleWishlist(product.id)}
                  aria-label={wishlisted ? 'Remove from Wishlist' : 'Add to Wishlist'}
                  className={`min-w-[48px] min-h-[48px] px-4 rounded-full border flex items-center justify-center gap-2 text-xs font-medium transition-colors shrink-0 ${
                    wishlisted
                      ? 'border-brand-gold bg-brand-stone text-brand-purple'
                      : 'border-brand-charcoal/25 text-brand-charcoal hover:border-brand-purple'
                  }`}
                >
                  <Heart
                    className={`w-4 h-4 ${
                      wishlisted ? 'fill-brand-purple text-brand-purple' : ''
                    }`}
                  />
                  <span className="hidden sm:inline">
                    {wishlisted ? 'Wishlisted' : 'Wishlist'}
                  </span>
                </button>
              </div>

              <button
                type="button"
                onClick={handleBuyNowCheckout}
                className="w-full min-h-[48px] py-3.5 sm:py-4 px-5 sm:px-6 rounded-full border border-brand-purple bg-brand-stone/60 hover:bg-brand-purple hover:text-brand-ivory text-brand-purple text-xs font-semibold uppercase tracking-[0.12em] sm:tracking-[0.14em] transition-colors text-center"
              >
                Buy Now — Proceed to Checkout
              </button>

              <a
                href={enquiryUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 py-3 px-5 rounded-full border border-brand-gold/50 hover:border-brand-purple bg-brand-ivory text-brand-charcoal hover:text-brand-purple text-xs font-medium transition-colors text-center"
              >
                <MessageCircle className="w-4 h-4 shrink-0 text-brand-purple" />
                <span className="leading-snug">
                  Product Enquiry on WhatsApp ({siteConfig.whatsapp.displayNumber})
                </span>
              </a>
            </div>

            {/* Policy Disclosures (Returns, Sale Items, Shipping, Damage Report) */}
            <div className="p-4 bg-brand-stone/55 border border-brand-gold/30 rounded-[18px] text-[11px] text-brand-charcoal/80 space-y-1.5 leading-relaxed">
              {(product.originalPrice && product.originalPrice > product.price) ||
              (product.discountPercent ?? 0) > 0 ? (
                <p className="text-brand-purple font-semibold">
                  Sale / Offer Item: Not eligible for normal returns. One (1) free size exchange per order is available, subject to stock. Statutory rights for damaged, defective, or incorrect items remain unaffected.
                </p>
              ) : (
                <p>
                  <span className="font-semibold text-brand-charcoal">Regular Returns:</span>{' '}
                  Within {siteConfig.policies.regularReturnWindowDays} days of delivery (unused, tags intact, free return pickup) or 1 free size exchange per order.
                </p>
              )}
              <p>
                <span className="font-semibold text-brand-charcoal">Shipping &amp; COD:</span>{' '}
                Estimated delivery {siteConfig.shipping.estimatedDeliveryDays}. COD fee{' '}
                {formatINR(siteConfig.shipping.codFee)} shown separately where enabled.
              </p>
              <p>
                <span className="font-semibold text-brand-charcoal">Damaged / Incorrect:</span>{' '}
                Report within {siteConfig.policies.damageReportWindowHours} hours of delivery via My Orders with photo/video evidence.
              </p>
              <div className="flex flex-wrap gap-x-3 gap-y-1 pt-1">
                <Link to="/shipping-policy" className="text-brand-purple underline underline-offset-4">
                  Shipping Policy
                </Link>
                <Link
                  to="/returns-and-refund-policy"
                  className="text-brand-purple underline underline-offset-4"
                >
                  Returns &amp; Refund Policy
                </Link>
                <Link
                  to="/cancellation-policy"
                  className="text-brand-purple underline underline-offset-4"
                >
                  Cancellation Policy
                </Link>
              </div>
            </div>

            {/* Structured Garment Specifications (Honest, Editable Fields Only) */}
            <div className="pt-5 border-t border-brand-stone space-y-3 text-xs text-brand-charcoal/85">
              <div>
                <span className="font-semibold text-brand-charcoal">Fabric &amp; Material: </span>
                <span>{product.fabric || 'Fabric details will be updated by our studio.'}</span>
              </div>
              {product.fitDetails && (
                <div>
                  <span className="font-semibold text-brand-charcoal">Fit &amp; Silhouette: </span>
                  <span>{product.fitDetails}</span>
                </div>
              )}
              {product.designDetails && (
                <div>
                  <span className="font-semibold text-brand-charcoal">
                    Embroidery &amp; Design Details:{' '}
                  </span>
                  <span>{product.designDetails}</span>
                </div>
              )}
              {product.fabricStory && (
                <div>
                  <span className="font-semibold text-brand-charcoal">Fabric Story: </span>
                  <span>{product.fabricStory}</span>
                </div>
              )}
              {product.careInstructions && (
                <div>
                  <span className="font-semibold text-brand-charcoal">Garment Care: </span>
                  <span>{product.careInstructions}</span>
                </div>
              )}
              <div className="pt-2 border-t border-brand-stone/70 space-y-1.5">
                <p>
                  <span className="font-semibold text-brand-charcoal">Shipping &amp; Dispatch: </span>
                  <span>
                    Complimentary over {formatINR(siteConfig.shipping.freeShippingThreshold)} ·{' '}
                    {siteConfig.shipping.estimatedDispatchDays}.{' '}
                    <Link to="/shipping-policy" className="text-brand-purple underline">
                      Shipping Policy
                    </Link>
                  </span>
                </p>
                <p>
                  <span className="font-semibold text-brand-charcoal">Returns &amp; Cancellation: </span>
                  <span>
                    Review our{' '}
                    <Link to="/return-policy" className="text-brand-purple underline">
                      Returns &amp; Refunds
                    </Link>{' '}
                    and{' '}
                    <Link to="/cancellation-policy" className="text-brand-purple underline">
                      Cancellation Policy
                    </Link>
                    .
                  </span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Genuine Customer Reviews Section */}
      <section
        id="customer-reviews"
        className="border-t border-brand-stone bg-brand-ivory py-12 sm:py-16"
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          <div className="lg:col-span-7 space-y-5">
            <div>
              <p className="text-[11px] uppercase tracking-[0.18em] text-brand-purple font-medium">
                Genuine Feedback
              </p>
              <h2 className="font-editorial text-2xl sm:text-3xl font-medium text-brand-charcoal mt-1">
                Customer Reviews {reviews.length > 0 ? `(${reviews.length})` : ''}
              </h2>
            </div>

            {loadingReviews ? (
              <p className="text-xs text-brand-charcoal/70">Loading reviews...</p>
            ) : reviews.length === 0 ? (
              <div className="p-6 rounded-[20px] bg-brand-stone/60 border border-brand-gold/35 space-y-1.5">
                <p className="text-sm font-medium text-brand-charcoal">
                  No verified customer reviews yet for {product.name}
                </p>
                <p className="text-xs text-brand-charcoal/75">
                  Reviews submitted by customers appear here once verified and approved by our studio team.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {reviews.map((rev) => (
                  <article
                    key={rev.id}
                    className="p-5 rounded-[20px] bg-brand-stone/50 border border-brand-gold/30 space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-1">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`w-3.5 h-3.5 ${
                              i < rev.rating
                                ? 'fill-brand-gold text-brand-gold'
                                : 'text-brand-charcoal/20'
                            }`}
                          />
                        ))}
                      </div>
                      {rev.isVerifiedBuyer && (
                        <span className="text-[10px] uppercase tracking-[0.12em] text-[#3C6E47] font-semibold">
                          Verified Buyer
                        </span>
                      )}
                    </div>
                    {rev.title && (
                      <h3 className="text-sm font-semibold text-brand-charcoal">{rev.title}</h3>
                    )}
                    <p className="text-xs sm:text-sm text-brand-charcoal/85 leading-relaxed">
                      {rev.comment}
                    </p>
                    <p className="text-[11px] text-brand-charcoal/65 pt-1">
                      {rev.reviewerName} · {rev.createdAt}
                    </p>
                  </article>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-5">
            <div className="p-5 sm:p-7 rounded-[24px] bg-brand-stone/65 border border-brand-gold/40 space-y-4">
              <h3 className="font-editorial text-2xl font-medium text-brand-charcoal">
                Write a Review
              </h3>
              {!user ? (
                <div className="space-y-3 text-xs text-brand-charcoal/80">
                  <p>
                    Sign in to your {siteConfig.brandName} account to share fit and fabric feedback. Verified buyers receive a Verified Buyer tag automatically.
                  </p>
                  <Link
                    to={`/login?redirect=${encodeURIComponent(`/product/${product.slug}`)}`}
                    className="inline-flex items-center justify-center px-6 py-2.5 rounded-full bg-brand-purple text-brand-ivory text-xs font-semibold uppercase tracking-[0.12em] hover:bg-brand-purple-hover transition-colors"
                  >
                    Sign In to Review
                  </Link>
                </div>
              ) : (
                <form onSubmit={handleReviewSubmit} className="space-y-3.5">
                  {!reviewsTablesReady && (
                    <p className="p-3 rounded-[14px] bg-brand-ivory border border-brand-gold/40 text-[11px] text-brand-charcoal/80">
                      Note: The <code>product_reviews</code> table is not active in Supabase yet. Admin setup details are available in the Admin Dashboard.
                    </p>
                  )}

                  <div>
                    <span className="block text-xs font-medium text-brand-purple mb-1.5">
                      Rating
                    </span>
                    <div className="flex items-center gap-1.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setReviewRating(star)}
                          aria-label={`Rate ${star} out of 5`}
                          className="p-1.5 rounded-full hover:bg-brand-ivory transition-colors"
                        >
                          <Star
                            className={`w-5 h-5 ${
                              star <= reviewRating
                                ? 'fill-brand-gold text-brand-gold'
                                : 'text-brand-charcoal/25'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-brand-purple mb-1">
                      Headline (Optional)
                    </label>
                    <input
                      type="text"
                      value={reviewTitle}
                      onChange={(e) => setReviewTitle(e.target.value)}
                      placeholder="e.g., True to size and breathable"
                      className="w-full min-h-[42px] px-4 py-2 rounded-[16px] bg-brand-ivory border border-brand-charcoal/20 text-xs focus:border-brand-purple focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-brand-purple mb-1">
                      Your Review *
                    </label>
                    <textarea
                      rows={3}
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      placeholder="Share details about the drape, comfort, or sizing..."
                      className="w-full px-4 py-2.5 rounded-[16px] bg-brand-ivory border border-brand-charcoal/20 text-xs focus:border-brand-purple focus:outline-none"
                    />
                  </div>

                  {reviewError && (
                    <p className="text-xs text-brand-purple font-medium">{reviewError}</p>
                  )}
                  {reviewNotice && (
                    <p className="text-xs text-[#3C6E47] font-medium">{reviewNotice}</p>
                  )}

                  <button
                    type="submit"
                    disabled={submittingReview}
                    className="w-full sm:w-auto px-7 py-2.5 min-h-[42px] rounded-full bg-brand-purple text-brand-ivory text-xs font-semibold uppercase tracking-[0.12em] hover:bg-brand-purple-hover disabled:opacity-60 transition-colors"
                  >
                    {submittingReview ? 'Submitting...' : 'Submit Review'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Related Products */}
      <section className="bg-brand-stone border-t border-brand-gold/30">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <div className="flex flex-wrap items-end justify-between gap-3 mb-7 sm:mb-8">
            <div>
              <p className="text-[11px] uppercase tracking-[0.18em] text-brand-purple font-medium">
                Pair With
              </p>
              <h2 className="font-editorial text-2xl sm:text-3xl font-medium text-brand-charcoal mt-1">
                You May Also Like
              </h2>
            </div>
            <Link
              to="/shop"
              className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-purple underline underline-offset-4"
            >
              View All
            </Link>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-3.5 gap-y-7 sm:gap-6 lg:gap-8">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </div>
      </section>

      {/* Fullscreen Lightbox Gallery Modal */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-[105] bg-brand-charcoal/90 flex items-center justify-center p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={`${product.name} image gallery`}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="Close gallery"
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-brand-ivory text-brand-purple border border-brand-gold flex items-center justify-center z-10"
          >
            <X className="w-5 h-5" />
          </button>

          {gallerySlides.length > 1 && (
            <>
              <button
                type="button"
                onClick={() =>
                  setActiveSlideIndex(
                    (idx) => (idx - 1 + gallerySlides.length) % gallerySlides.length
                  )
                }
                aria-label="Previous image"
                className="absolute left-3 sm:left-6 w-10 h-10 rounded-full bg-brand-ivory/95 text-brand-purple border border-brand-gold flex items-center justify-center z-10"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setActiveSlideIndex((idx) => (idx + 1) % gallerySlides.length)
                }
                aria-label="Next image"
                className="absolute right-3 sm:right-6 w-10 h-10 rounded-full bg-brand-ivory/95 text-brand-purple border border-brand-gold flex items-center justify-center z-10"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}

          <div className="w-full max-w-lg aspect-[3/4] rounded-[24px] bg-brand-ivory border border-brand-gold/50 overflow-hidden shadow-2xl">
            <ProductVisual
              name={product.name}
              primaryImage={activeSlide?.imageUrl}
              imageFocalPosition={product.imageFocalPosition}
              silhouette={product.silhouette}
              patternType={product.patternType}
              accentHex={selectedColor?.hex ?? product.accentHex}
              fabricLabel={product.fabric}
              colorName={selectedColor?.name ?? product.colors[0]?.name}
              mode={activeSlide?.mode ?? 'primary'}
            />
          </div>
        </div>
      )}

      {/* Quick Size Guide Modal */}
      {sizeGuideOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-brand-charcoal/55">
          <div className="bg-brand-ivory text-brand-charcoal max-w-xl w-full max-h-[90vh] overflow-y-auto p-5 sm:p-8 rounded-[24px] border border-brand-gold/50 shadow-2xl">
            <div className="flex items-center justify-between gap-3 pb-4 border-b border-brand-stone">
              <h2 className="font-editorial text-xl sm:text-2xl font-medium text-brand-charcoal">
                {siteConfig.brandName} — Size Guide (Inches)
              </h2>
              <button
                type="button"
                onClick={() => setSizeGuideOpen(false)}
                aria-label="Close size guide"
                className="w-10 h-10 rounded-full flex items-center justify-center text-brand-charcoal/70 hover:text-brand-purple hover:bg-brand-stone/60 transition-colors shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="mt-5 overflow-x-auto">
              <table className="w-full text-left text-xs tabular-nums border-collapse">
                <thead>
                  <tr className="border-b border-brand-stone text-brand-purple uppercase tracking-wider">
                    <th className="py-2.5 pr-4">Size</th>
                    <th className="py-2.5 pr-4">Bust</th>
                    <th className="py-2.5 pr-4">Waist</th>
                    <th className="py-2.5 pr-4">Hip</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-stone text-brand-charcoal">
                  {[
                    ['XS', '32"', '26"', '35"'],
                    ['S', '34"', '28"', '37"'],
                    ['M', '36"', '30"', '39"'],
                    ['L', '38"', '32"', '41"'],
                    ['XL', '40"', '34"', '43"'],
                    ['XXL', '42"', '36"', '45"'],
                  ].map(([sz, b, w, h]) => (
                    <tr key={sz}>
                      <td className="py-2.5 pr-4 font-semibold">{sz}</td>
                      <td className="py-2.5 pr-4">{b}</td>
                      <td className="py-2.5 pr-4">{w}</td>
                      <td className="py-2.5 pr-4">{h}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-5 flex flex-wrap justify-between items-center gap-3 text-xs text-brand-charcoal/70">
              <Link to="/size-guide" className="underline text-brand-purple">
                Open Full Size &amp; Measuring Guide
              </Link>
              <button
                type="button"
                onClick={() => setSizeGuideOpen(false)}
                className="px-5 py-2 rounded-full bg-brand-purple text-brand-ivory font-medium hover:bg-brand-purple-hover transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
