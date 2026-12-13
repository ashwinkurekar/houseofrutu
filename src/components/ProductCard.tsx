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
    <article className="group flex flex-col min-w-0">
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-brand-stone">
        <Link
          to={`/product/${product.slug}`}
          className="block w-full h-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-burgundy"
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
            className="transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        </Link>

        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={wishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          className="absolute top-2 right-2 sm:top-3 sm:right-3 w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center bg-brand-ivory/95 hover:bg-brand-ivory text-brand-charcoal transition-colors border border-brand-gold/45 hover:border-brand-burgundy"
        >
          <Heart
            className={`w-3.5 h-3.5 sm:w-4 sm:h-4 transition-colors ${
              wishlisted ? 'fill-brand-burgundy text-brand-burgundy' : 'text-brand-charcoal'
            }`}
          />
        </button>

        {product.stockStatus === 'Low Stock' && (
          <div className="absolute bottom-2 left-2 sm:bottom-3 sm:left-3 bg-brand-ivory/95 px-2 sm:px-2.5 py-0.5 sm:py-1 text-[10px] sm:text-[11px] font-medium tracking-wide text-brand-burgundy border border-brand-gold/50">
            Low Stock
          </div>
        )}
      </div>

      <div className="pt-2.5 sm:pt-3.5 flex flex-col gap-1 min-w-0">
        <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[10px] sm:text-[11px] uppercase tracking-[0.08em] sm:tracking-[0.12em] text-brand-charcoal/65">
          <span className="truncate">{product.categoryLabel}</span>
          <span aria-hidden="true">·</span>
          <span className="whitespace-nowrap">
            {product.colors.length} {product.colors.length === 1 ? 'Shade' : 'Shades'}
          </span>
        </div>

        <Link
          to={`/product/${product.slug}`}
          className="text-[13px] sm:text-[15px] font-medium text-brand-charcoal hover:text-brand-burgundy transition-colors line-clamp-2 sm:line-clamp-1 leading-snug"
        >
          {product.name}
        </Link>

        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 tabular-nums text-[13px] sm:text-[14px]">
          <span className="font-semibold text-brand-charcoal">
            {formatINR(product.price)}
          </span>
          {product.originalPrice && product.originalPrice > product.price && (
            <>
              <span className="text-brand-charcoal/50 line-through text-[11px] sm:text-[13px]">
                {formatINR(product.originalPrice)}
              </span>
              {product.discountPercent && (
                <span className="text-brand-burgundy text-[11px] sm:text-[12px] font-medium whitespace-nowrap">
                  {product.discountPercent}% off
                </span>
              )}
            </>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          {product.colors.map((c) => (
            <span
              key={c.name}
              title={c.name}
              className="w-3 h-3 border border-brand-charcoal/25"
              style={{ backgroundColor: c.hex }}
            />
          ))}
        </div>
      </div>
    </article>
  );
}
