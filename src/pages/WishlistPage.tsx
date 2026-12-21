import { ArrowRight, Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageMeta } from '@/src/components/PageMeta';
import { ProductVisual } from '@/src/components/ProductVisual';
import { formatINR, siteConfig } from '@/src/config/siteConfig';
import { useCatalog } from '@/src/context/AdminDemoContext';
import { useCart } from '@/src/context/CartContext';
import { useWishlist } from '@/src/context/WishlistContext';

export function WishlistPage() {
  const { products } = useCatalog();
  const { wishlistIds, removeFromWishlist, clearWishlist } = useWishlist();
  const { addToCart } = useCart();

  const savedProducts = products.filter((p) => wishlistIds.includes(p.id));

  return (
    <div className="bg-brand-ivory">
      <PageMeta
        title={`Wishlist — ${siteConfig.brandName}`}
        description={`View your saved favourites from ${siteConfig.brandName}.`}
      />

      <section className="bg-brand-stone border-b border-brand-gold/30">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-[11px] uppercase tracking-[0.18em] text-brand-purple font-medium">
              {siteConfig.brandName} · Saved Collection
            </p>
            <h1 className="font-editorial text-3xl sm:text-5xl font-medium text-brand-charcoal mt-1.5">
              Your Wishlist <span className="text-brand-charcoal/65 text-2xl sm:text-3xl tabular-nums">({savedProducts.length})</span>
            </h1>
          </div>
          {savedProducts.length > 0 && (
            <button
              type="button"
              onClick={clearWishlist}
              className="text-xs text-brand-purple hover:text-brand-charcoal underline underline-offset-4 self-start sm:self-auto"
            >
              Clear Wishlist
            </button>
          )}
        </div>
      </section>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        {savedProducts.length === 0 ? (
          <div className="max-w-lg mx-auto py-14 sm:py-16 px-6 sm:px-8 bg-brand-stone border border-brand-gold/40 rounded-[24px] text-center">
            <div className="w-16 h-16 bg-brand-ivory border border-brand-gold/40 rounded-full mx-auto flex items-center justify-center mb-5">
              <Heart className="w-6 h-6 text-brand-purple" />
            </div>
            <h2 className="font-editorial text-3xl font-medium text-brand-charcoal">
              No pieces saved yet
            </h2>
            <p className="text-sm text-brand-charcoal/75 mt-3">
              Tap the heart icon on any silhouette to keep your favourites here across visits.
            </p>
            <Link
              to="/shop"
              className="mt-7 inline-flex items-center gap-2 px-7 py-3.5 bg-brand-purple text-brand-ivory text-xs font-semibold uppercase tracking-[0.14em] rounded-full hover:bg-brand-purple-hover transition-colors"
            >
              <span>Explore Shop All</span>
              <ArrowRight className="w-4 h-4 text-brand-gold" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-6 lg:gap-8">
            {savedProducts.map((product) => (
              <div
                key={product.id}
                className="flex flex-col border border-brand-gold/35 bg-brand-stone rounded-[20px] p-2 sm:p-2.5 min-w-0"
              >
                <Link
                  to={`/product/${product.slug}`}
                  className="aspect-[3/4] w-full overflow-hidden rounded-[14px] bg-brand-stone block"
                >
                  <ProductVisual
                    name={product.name}
                    primaryImage={product.primaryImage}
                    imageFocalPosition={product.imageFocalPosition}
                    silhouette={product.silhouette}
                    patternType={product.patternType}
                    accentHex={product.accentHex}
                  />
                </Link>

                <div className="px-1.5 pt-3 pb-1.5 sm:px-2 sm:pt-3.5 sm:pb-2 flex-1 flex flex-col justify-between gap-3 sm:gap-4 min-w-0">
                  <div className="min-w-0">
                    <p className="text-[10px] sm:text-[11px] uppercase tracking-[0.1em] sm:tracking-[0.12em] text-brand-charcoal/65 truncate">
                      {product.categoryLabel}
                    </p>
                    <Link
                      to={`/product/${product.slug}`}
                      className="font-editorial text-[16px] sm:text-[18px] font-medium text-brand-charcoal hover:text-brand-purple hover:underline mt-0.5 block line-clamp-2 sm:line-clamp-1 leading-snug"
                    >
                      {product.name}
                    </Link>
                    <p className="font-editorial text-[16px] sm:text-[17px] font-semibold tabular-nums text-brand-charcoal mt-1">
                      {formatINR(product.price)}
                    </p>
                  </div>

                  <div className="flex gap-1.5 sm:gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        addToCart(
                          product,
                          product.sizes[0] ?? 'M',
                          product.colors[0],
                          1
                        )
                      }
                      className="flex-1 min-h-[40px] inline-flex items-center justify-center gap-1.5 py-2 px-2 sm:px-3 bg-brand-purple text-brand-ivory text-[11px] sm:text-xs font-medium rounded-full hover:bg-brand-purple-hover transition-colors whitespace-nowrap"
                    >
                      <ShoppingBag className="w-3.5 h-3.5 shrink-0 text-brand-gold" />
                      <span className="sm:hidden">Add</span>
                      <span className="hidden sm:inline">Add to Cart</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => removeFromWishlist(product.id)}
                      aria-label={`Remove ${product.name} from wishlist`}
                      className="w-10 h-10 flex items-center justify-center border border-brand-charcoal/20 rounded-full bg-brand-ivory text-brand-charcoal/70 hover:text-brand-purple hover:border-brand-purple shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
