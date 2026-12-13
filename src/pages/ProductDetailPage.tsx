import { useEffect, useState } from 'react';
import {
  Check,
  Heart,
  MessageCircle,
  Minus,
  Plus,
  Ruler,
  ShoppingBag,
  Star,
  X,
} from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { PageMeta } from '@/src/components/PageMeta';
import { ProductCard } from '@/src/components/ProductCard';
import { ProductVisual, ProductVisualMode } from '@/src/components/ProductVisual';
import { formatINR, siteConfig } from '@/src/config/siteConfig';
import { useCatalog } from '@/src/context/AdminDemoContext';
import { useCart } from '@/src/context/CartContext';
import { useWishlist } from '@/src/context/WishlistContext';
import { getProductBySlug, getRelatedProducts } from '@/src/data/products';
import { buildProductEnquiryWhatsAppUrl } from '@/src/services/whatsappService';
import { ProductColorOption } from '@/src/types/store';

const GALLERY_VIEWS: Array<{ mode: ProductVisualMode; label: string }> = [
  { mode: 'primary', label: 'Primary View' },
  { mode: 'detail', label: 'Silhouette & Detail' },
  { mode: 'fabric', label: 'Textile & Shade' },
];

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { products } = useCatalog();
  const { addToCart, closeDrawer } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();

  const product = slug ? getProductBySlug(products, slug) : undefined;

  const [activeView, setActiveView] = useState<ProductVisualMode>('primary');
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [selectedColor, setSelectedColor] = useState<ProductColorOption | null>(null);
  const [quantity, setQuantity] = useState<number>(1);
  const [validationError, setValidationError] = useState<string>('');
  const [addedFeedback, setAddedFeedback] = useState<boolean>(false);
  const [sizeGuideOpen, setSizeGuideOpen] = useState<boolean>(false);

  useEffect(() => {
    setActiveView('primary');
    setSelectedSize('');
    setSelectedColor(null);
    setQuantity(1);
    setValidationError('');
    setAddedFeedback(false);
  }, [slug]);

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
          className="mt-8 inline-block px-7 py-3.5 bg-brand-burgundy text-brand-ivory text-xs font-semibold uppercase tracking-[0.14em] hover:bg-brand-burgundy-hover transition-colors"
        >
          Explore Shop All
        </Link>
      </div>
    );
  }

  const wishlisted = isWishlisted(product.id);
  const related = getRelatedProducts(products, product, 4);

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

  const enquiryUrl = buildProductEnquiryWhatsAppUrl({
    product,
    selectedSize: selectedSize || undefined,
    selectedColorName: selectedColor?.name,
  });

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
        <Link to="/" className="hover:text-brand-burgundy">
          Home
        </Link>
        <span aria-hidden="true">/</span>
        <Link to={`/category/${product.category}`} className="hover:text-brand-burgundy">
          {product.categoryLabel}
        </Link>
        <span aria-hidden="true">/</span>
        <span className="text-brand-burgundy font-medium">{product.name}</span>
      </nav>

      {/* Main Product Module */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pb-12 sm:pb-16 lg:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-14 items-start">
          {/* Left: Gallery with Thumbnails */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-[88px_1fr] gap-3 sm:gap-4 min-w-0">
            <div className="order-2 sm:order-1 grid grid-cols-3 sm:grid-cols-1 gap-2.5 sm:gap-3">
              {GALLERY_VIEWS.map((view) => (
                <button
                  key={view.mode}
                  type="button"
                  onClick={() => setActiveView(view.mode)}
                  aria-label={`View ${view.label}`}
                  className={`aspect-[3/4] overflow-hidden border transition-colors ${
                    activeView === view.mode
                      ? 'border-brand-gold ring-1 ring-brand-gold'
                      : 'border-brand-stone hover:border-brand-gold/60'
                  }`}
                >
                  <ProductVisual
                    name={product.name}
                    primaryImage={product.primaryImage}
                    imageFocalPosition={product.imageFocalPosition}
                    silhouette={product.silhouette}
                    patternType={product.patternType}
                    accentHex={selectedColor?.hex ?? product.accentHex}
                    fabricLabel={product.fabric}
                    colorName={selectedColor?.name ?? product.colors[0]?.name}
                    mode={view.mode}
                  />
                </button>
              ))}
            </div>

            <div className="order-1 sm:order-2 aspect-[3/4] w-full overflow-hidden bg-brand-stone border border-brand-gold/30">
              <ProductVisual
                name={product.name}
                primaryImage={product.primaryImage}
                imageFocalPosition={product.imageFocalPosition}
                silhouette={product.silhouette}
                patternType={product.patternType}
                accentHex={selectedColor?.hex ?? product.accentHex}
                fabricLabel={product.fabric}
                colorName={selectedColor?.name ?? product.colors[0]?.name}
                mode={activeView}
              />
            </div>
          </div>

          {/* Right: Purchase Module */}
          <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-5 sm:space-y-6 min-w-0">
            <div>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-brand-charcoal/70">
                <span className="uppercase tracking-[0.14em] text-brand-burgundy font-medium">{product.categoryLabel}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">SKU: {product.sku}</span>
                <span aria-hidden="true">·</span>
                <span
                  className={
                    product.stockStatus === 'In Stock'
                      ? 'text-[#3C6E47] font-medium'
                      : 'text-brand-burgundy font-medium'
                  }
                >
                  {product.stockStatus} ({product.stockCount} available)
                </span>
              </div>

              <h1 className="font-editorial text-3xl sm:text-4xl font-medium text-brand-charcoal mt-2">
                {product.name}
              </h1>

              {/* Sample Rating */}
              <div className="flex items-center gap-2 mt-2.5 text-xs text-brand-charcoal/75">
                <span className="inline-flex items-center gap-1 font-semibold text-brand-charcoal">
                  <Star className="w-3.5 h-3.5 fill-brand-gold text-brand-gold" />
                  {product.rating.toFixed(1)}
                </span>
                <span>({product.reviewCount} reviews)</span>
              </div>

              {/* Price */}
              <div className="mt-4 flex flex-wrap items-baseline gap-2.5 sm:gap-3 tabular-nums">
                <span className="text-xl sm:text-2xl font-semibold text-brand-charcoal">
                  {formatINR(product.price)}
                </span>
                {product.originalPrice && product.originalPrice > product.price && (
                  <>
                    <span className="text-sm sm:text-base text-brand-charcoal/50 line-through">
                      {formatINR(product.originalPrice)}
                    </span>
                    {product.discountPercent && (
                      <span className="text-xs sm:text-sm font-medium text-brand-burgundy">
                        Save {product.discountPercent}%
                      </span>
                    )}
                  </>
                )}
              </div>
              <p className="text-[11px] text-brand-charcoal/65 mt-1">
                Inclusive of all taxes · Complimentary shipping over{' '}
                {formatINR(siteConfig.shipping.freeShippingThreshold)}
              </p>
            </div>

            <p className="text-sm text-brand-charcoal/85 leading-relaxed border-t border-brand-stone pt-5">
              {product.description}
            </p>

            {/* Colour Selector */}
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-burgundy">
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
                      className={`inline-flex items-center gap-2.5 px-3.5 py-2 min-h-[42px] border text-xs transition-colors ${
                        active
                          ? 'border-brand-gold ring-1 ring-brand-gold bg-brand-stone font-semibold text-brand-charcoal'
                          : 'border-brand-charcoal/20 text-brand-charcoal/80 hover:border-brand-burgundy'
                      }`}
                    >
                      <span
                        className="w-4 h-4 border border-brand-charcoal/25 shrink-0"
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
                <span className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-burgundy">
                  Select Size:{' '}
                  <span className="font-normal normal-case tracking-normal text-brand-charcoal/75">
                    {selectedSize || 'Choose a size'}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => setSizeGuideOpen(true)}
                  className="inline-flex items-center gap-1.5 text-xs text-brand-burgundy underline underline-offset-4 hover:text-brand-charcoal"
                >
                  <Ruler className="w-3.5 h-3.5 text-brand-gold" />
                  <span>Size Guide</span>
                </button>
              </div>
              <div className="flex flex-wrap gap-2 sm:gap-2.5">
                {product.sizes.map((size) => {
                  const active = selectedSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => {
                        setSelectedSize(size);
                        setValidationError('');
                      }}
                      className={`min-w-[46px] min-h-[42px] px-3.5 sm:px-4 py-2 border text-xs font-medium transition-colors ${
                        active
                          ? 'border-brand-burgundy bg-brand-burgundy text-brand-ivory ring-1 ring-brand-gold/50'
                          : 'border-brand-charcoal/20 text-brand-charcoal hover:border-brand-burgundy'
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity */}
            <div className="flex items-center gap-4">
              <span className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-burgundy">
                Quantity
              </span>
              <div className="inline-flex items-center border border-brand-charcoal/20 bg-brand-stone/35">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="w-10 h-10 flex items-center justify-center hover:bg-brand-stone"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-10 text-center text-sm font-medium tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                  aria-label="Increase quantity"
                  className="w-10 h-10 flex items-center justify-center hover:bg-brand-stone"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Validation Message */}
            {validationError && (
              <div
                role="alert"
                className="p-3.5 bg-brand-burgundy/8 border border-brand-burgundy/40 text-xs font-medium text-brand-burgundy"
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
                  className="flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 py-3.5 sm:py-4 px-4 sm:px-6 bg-brand-burgundy text-brand-ivory text-xs font-semibold uppercase tracking-[0.12em] sm:tracking-[0.14em] hover:bg-brand-burgundy-hover transition-colors"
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
                  className={`min-w-[48px] min-h-[48px] px-3.5 sm:px-4 border flex items-center justify-center gap-2 text-xs font-medium transition-colors shrink-0 ${
                    wishlisted
                      ? 'border-brand-gold bg-brand-stone text-brand-burgundy'
                      : 'border-brand-charcoal/25 text-brand-charcoal hover:border-brand-burgundy'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${wishlisted ? 'fill-brand-burgundy text-brand-burgundy' : ''}`} />
                  <span className="hidden sm:inline">
                    {wishlisted ? 'Wishlisted' : 'Wishlist'}
                  </span>
                </button>
              </div>

              <button
                type="button"
                onClick={handleBuyNowCheckout}
                className="w-full min-h-[48px] py-3.5 sm:py-4 px-4 sm:px-6 border border-brand-burgundy bg-brand-stone/60 hover:bg-brand-burgundy hover:text-brand-ivory text-brand-burgundy text-xs font-semibold uppercase tracking-[0.12em] sm:tracking-[0.14em] transition-colors text-center"
              >
                Buy Now — Proceed to Checkout
              </button>

              <a
                href={enquiryUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 py-3 px-4 border border-brand-gold/50 hover:border-brand-burgundy bg-brand-ivory text-brand-charcoal hover:text-brand-burgundy text-xs font-medium transition-colors text-center"
              >
                <MessageCircle className="w-4 h-4 shrink-0 text-brand-burgundy" />
                <span className="leading-snug">
                  Product Enquiry on WhatsApp ({siteConfig.whatsapp.displayNumber})
                </span>
              </a>
            </div>

            {/* Fabric & Care */}
            <div className="pt-5 border-t border-brand-stone space-y-3 text-xs text-brand-charcoal/80">
              <div>
                <span className="font-semibold text-brand-charcoal">Fabric &amp; Composition: </span>
                <span>{product.fabric}</span>
              </div>
              <div>
                <span className="font-semibold text-brand-charcoal">Garment Care: </span>
                <span>{product.careInstructions}</span>
              </div>
              <div>
                <span className="font-semibold text-brand-charcoal">Dispatch: </span>
                <span>Ships within {siteConfig.shipping.estimatedDispatchDays}.</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Related Products */}
      <section className="bg-brand-stone border-t border-brand-gold/30">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <div className="flex flex-wrap items-end justify-between gap-3 mb-7 sm:mb-8">
            <div>
              <p className="text-[11px] uppercase tracking-[0.18em] text-brand-burgundy font-medium">
                Pair With
              </p>
              <h2 className="font-editorial text-2xl sm:text-3xl font-medium text-brand-charcoal mt-1">
                You May Also Like
              </h2>
            </div>
            <Link
              to="/shop"
              className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-burgundy underline underline-offset-4"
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

      {/* Quick Size Guide Modal */}
      {sizeGuideOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-brand-charcoal/55">
          <div className="bg-brand-ivory text-brand-charcoal max-w-xl w-full max-h-[90vh] overflow-y-auto p-5 sm:p-8 border border-brand-gold/50 shadow-2xl">
            <div className="flex items-center justify-between gap-3 pb-4 border-b border-brand-stone">
              <h2 className="font-editorial text-xl sm:text-2xl font-medium text-brand-charcoal">
                {siteConfig.brandName} — Size Guide (Inches)
              </h2>
              <button
                type="button"
                onClick={() => setSizeGuideOpen(false)}
                aria-label="Close size guide"
                className="w-10 h-10 flex items-center justify-center text-brand-charcoal/70 hover:text-brand-burgundy shrink-0 -mr-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="mt-5 overflow-x-auto">
              <table className="w-full text-left text-xs tabular-nums border-collapse">
                <thead>
                  <tr className="border-b border-brand-stone text-brand-burgundy uppercase tracking-wider">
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
              <Link to="/size-guide" className="underline text-brand-burgundy">
                Open Full Size &amp; Measuring Guide
              </Link>
              <button
                type="button"
                onClick={() => setSizeGuideOpen(false)}
                className="px-4 py-2 bg-brand-burgundy text-brand-ivory font-medium hover:bg-brand-burgundy-hover transition-colors"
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
