import { Heart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ProductVisual } from '@/src/components/ProductVisual';
import { formatINR } from '@/src/config/siteConfig';
import { useWishlist } from '@/src/context/WishlistContext';
import { Product } from '@/src/types/store';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { isWishlisted, toggleWishlist } = useWishlist();
  const wishlisted = isWishlisted(product.id);

  return (
    <article className="group flex flex-col min-w-0 p-2 sm:p-2.5 rounded-[20px] bg-brand-stone/45 border border-brand-gold-dark/30 hover:border-brand-gold-dark/75 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-14px_rgba(50,26,61,0.22)]">
      <div className="relative aspect-[3/4] w-full rounded-[14px] overflow-hidden bg-brand-stone">
        <Link
          to={`/product/${product.slug}`}
          className="block w-full h-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-purple"
          aria-label={`View ${product.name}`}
        >
          <ProductVisual
            name={product.name}
            primaryImage={product.primaryImage}
            imageFocalPosition={product.imageFocalPosition}
            silhouette={product.silhouette}
            patternType={product.patternType}
            accentHex={product.accentHex}
            fabricLabel={product.fabric}
            colorName={product.colors[0]?.name}
            className="transition-transform duration-500 ease-out group-hover:scale-[1.04]"
          />
        </Link>

        {/* Subtle Matte Antique Gold Discount Label when applicable */}
        {product.originalPrice &&
          product.originalPrice > product.price &&
          Boolean(product.discountPercent) && (
            <div className="absolute top-2.5 left-2.5 sm:top-3 sm:left-3 rounded-full bg-brand-mustard text-brand-purple px-2.5 sm:px-3 py-0.5 sm:py-1 text-[10px] font-semibold uppercase tracking-[0.1em] shadow-xs">
              {product.discountPercent}% OFF
            </div>
          )}

        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={wishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          className="absolute top-2 right-2 sm:top-3 sm:right-3 w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center bg-brand-ivory/95 hover:bg-brand-ivory text-brand-charcoal transition-all border border-brand-gold/55 hover:border-brand-purple shadow-xs"
        >
          <Heart
            className={`w-4 h-4 transition-colors ${
              wishlisted ? 'fill-brand-purple text-brand-purple' : 'text-brand-charcoal'
            }`}
          />
        </button>

        {product.stockStatus === 'Low Stock' && (
          <div className="absolute bottom-2.5 left-2.5 sm:bottom-3 sm:left-3 rounded-full bg-brand-ivory/95 px-2.5 sm:px-3 py-0.5 sm:py-1 text-[10px] sm:text-[11px] font-medium tracking-wide text-brand-purple border border-brand-gold/55">
            Low Stock
          </div>
        )}
      </div>

      <div className="px-1.5 sm:px-2 pt-3 pb-1.5 flex flex-col gap-1.5 min-w-0 flex-1 justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[10px] sm:text-[11px] uppercase tracking-[0.08em] sm:tracking-[0.12em] text-brand-charcoal/65">
            <span className="truncate">{product.categoryLabel}</span>
            <span aria-hidden="true">·</span>
            <span className="whitespace-nowrap">
              {product.colors.length} {product.colors.length === 1 ? 'Shade' : 'Shades'}
            </span>
          </div>

          <Link
            to={`/product/${product.slug}`}
            className="font-editorial text-[16px] sm:text-[18px] font-medium text-brand-charcoal hover:text-brand-purple transition-colors line-clamp-2 sm:line-clamp-1 leading-snug mt-1 block"
          >
            {product.name}
          </Link>
        </div>

        <div className="space-y-2 pt-0.5">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 tabular-nums font-editorial text-[15px] sm:text-[17px]">
            <span className="font-semibold text-brand-purple">
              {formatINR(product.price)}
            </span>
            {product.originalPrice && product.originalPrice > product.price && (
              <span className="text-brand-charcoal/50 line-through text-[13px] sm:text-[14px]">
                {formatINR(product.originalPrice)}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {product.colors.map((c) => (
              <span
                key={c.name}
                title={c.name}
                className="w-3 h-3 rounded-full border border-brand-charcoal/30"
                style={{ backgroundColor: c.hex }}
              />
            ))}
          </div>
        </div>
      </div>
    </article>
  );
}
