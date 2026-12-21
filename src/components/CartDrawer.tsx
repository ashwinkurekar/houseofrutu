import { Minus, Plus, ShoppingBag, Trash2, X, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ProductVisual } from '@/src/components/ProductVisual';
import { formatINR, siteConfig } from '@/src/config/siteConfig';
import { useCart } from '@/src/context/CartContext';

export function CartDrawer() {
  const {
    items,
    itemCount,
    subtotal,
    estimatedShipping,
    estimatedTotal,
    isDrawerOpen,
    closeDrawer,
    updateQuantity,
    removeFromCart,
  } = useCart();

  if (!isDrawerOpen) return null;

  const remainingForFreeShipping = Math.max(
    0,
    siteConfig.shipping.freeShippingThreshold - subtotal
  );

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-brand-charcoal/50 transition-opacity"
        onClick={closeDrawer}
        aria-hidden="true"
      />

      <aside
        aria-label="Shopping cart drawer"
        className="relative w-[92vw] sm:w-full max-w-[440px] bg-brand-ivory text-brand-charcoal h-full flex flex-col justify-between shadow-2xl z-10 border-l border-brand-gold/40 rounded-l-[24px] overflow-hidden"
      >
        <div className="px-4 sm:px-6 py-4 sm:py-5 border-b border-brand-stone flex items-center justify-between">
          <div className="flex items-center gap-2.5 min-w-0">
            <ShoppingBag className="w-4 h-4 text-brand-purple shrink-0" />
            <h2 className="text-base font-medium text-brand-charcoal font-sans truncate">
              Your Shopping Bag{' '}
              <span className="text-brand-charcoal/65 tabular-nums">({itemCount})</span>
            </h2>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Close shopping bag"
            className="w-10 h-10 rounded-full flex items-center justify-center text-brand-charcoal/70 hover:text-brand-purple hover:bg-brand-stone/70 transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {items.length > 0 && (
          <div className="px-4 sm:px-6 py-2.5 bg-brand-stone border-b border-brand-charcoal/15 text-xs text-brand-charcoal/80">
            {remainingForFreeShipping === 0 ? (
              <span className="font-medium text-brand-purple">
                Your order qualifies for complimentary standard shipping across India.
              </span>
            ) : (
              <span>
                Add{' '}
                <strong className="text-brand-charcoal tabular-nums">
                  {formatINR(remainingForFreeShipping)}
                </strong>{' '}
                more for complimentary shipping (orders{' '}
                {formatINR(siteConfig.shipping.freeShippingThreshold)}+).
              </span>
            )}
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-5 space-y-5">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-14 h-14 rounded-full bg-brand-stone border border-brand-gold/40 flex items-center justify-center mb-4">
                <ShoppingBag className="w-6 h-6 text-brand-purple" />
              </div>
              <p className="font-editorial text-2xl text-brand-charcoal">Your bag is empty</p>
              <p className="text-sm text-brand-charcoal/70 mt-2 max-w-[260px]">
                Explore our new arrivals in kurtis, dresses, and stonewashed linen sets.
              </p>
              <Link
                to="/shop"
                onClick={closeDrawer}
                className="mt-6 inline-flex items-center gap-2 px-6 py-3 rounded-full bg-brand-purple text-brand-ivory text-xs font-medium uppercase tracking-[0.14em] hover:bg-brand-purple-hover transition-colors"
              >
                <span>Continue Shopping</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.cartItemId}
                className="flex gap-4 pb-5 border-b border-brand-stone last:border-b-0"
              >
                <Link
                  to={`/product/${item.slug}`}
                  onClick={closeDrawer}
                  className="w-20 aspect-[3/4] shrink-0 rounded-[12px] bg-brand-stone overflow-hidden"
                >
                  <ProductVisual
                    name={item.name}
                    primaryImage={item.primaryImage}
                    silhouette={item.silhouette}
                    patternType={item.patternType}
                    accentHex={item.accentHex}
                  />
                </Link>

                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        to={`/product/${item.slug}`}
                        onClick={closeDrawer}
                        className="font-editorial text-[16px] font-medium text-brand-charcoal hover:text-brand-purple hover:underline truncate"
                      >
                        {item.name}
                      </Link>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.cartItemId)}
                        aria-label={`Remove ${item.name}`}
                        className="w-8 h-8 rounded-full flex items-center justify-center text-brand-charcoal/55 hover:text-brand-purple hover:bg-brand-stone/60 -mr-1 shrink-0 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-xs text-brand-charcoal/70 mt-0.5">
                      Size: {item.selectedSize} · Colour: {item.selectedColor.name}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-3 gap-2">
                    <div className="inline-flex items-center rounded-full border border-brand-charcoal/20 bg-brand-stone/35 overflow-hidden">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.cartItemId, item.quantity - 1)}
                        aria-label="Decrease quantity"
                        className="w-9 h-9 rounded-full flex items-center justify-center text-brand-charcoal hover:bg-brand-stone transition-colors"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-8 text-center text-xs font-medium tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.cartItemId, item.quantity + 1)}
                        aria-label="Increase quantity"
                        className="w-9 h-9 rounded-full flex items-center justify-center text-brand-charcoal hover:bg-brand-stone transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <p className="font-editorial text-[16px] font-semibold tabular-nums text-brand-charcoal">
                      {formatINR(item.price * item.quantity)}
                    </p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="p-4 sm:p-6 border-t border-brand-charcoal/15 bg-brand-stone space-y-4">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-brand-charcoal/80">
                <span>Subtotal</span>
                <span className="tabular-nums font-medium text-brand-charcoal">
                  {formatINR(subtotal)}
                </span>
              </div>
              <div className="flex justify-between text-brand-charcoal/80">
                <span>Estimated Shipping</span>
                <span className="tabular-nums">
                  {estimatedShipping === 0 ? 'Complimentary' : formatINR(estimatedShipping)}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-brand-charcoal/15 text-base font-semibold text-brand-charcoal">
                <span>Estimated Total</span>
                <span className="tabular-nums">{formatINR(estimatedTotal)}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2.5">
              <Link
                to="/checkout"
                onClick={closeDrawer}
                className="w-full py-3.5 rounded-full bg-brand-purple text-brand-ivory text-center text-xs font-medium uppercase tracking-[0.14em] hover:bg-brand-purple-hover transition-colors"
              >
                Proceed to Checkout
              </Link>
              <Link
                to="/cart"
                onClick={closeDrawer}
                className="w-full py-2.5 rounded-full bg-brand-ivory border border-brand-purple/50 hover:border-brand-purple text-brand-purple text-center text-xs font-medium transition-colors"
              >
                View Full Shopping Bag
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
