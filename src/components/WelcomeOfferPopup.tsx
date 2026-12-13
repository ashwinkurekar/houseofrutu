import { useEffect, useState } from 'react';
import { ArrowRight, X } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { siteConfig } from '@/src/config/siteConfig';
import { useAuth } from '@/src/context/AuthContext';

const WELCOME_POPUP_STORAGE_KEY = 'houseofrutu_welcome_popup_v1';
const EXCLUDED_ROUTES = new Set([
  '/login',
  '/register',
  '/forgot-password',
  '/reset-password',
  '/auth/callback',
  '/checkout',
  '/admin',
]);

export function WelcomeOfferPopup() {
  const { user, loading: authLoading } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const [isOpen, setIsOpen] = useState(false);
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    if (authLoading || user) {
      setIsOpen(false);
      return;
    }

    if (EXCLUDED_ROUTES.has(pathname) || pathname.startsWith('/order-confirmation')) {
      setIsOpen(false);
      return;
    }

    try {
      if (window.localStorage.getItem(WELCOME_POPUP_STORAGE_KEY)) {
        return;
      }
    } catch {
      // Ignore storage access restrictions
    }

    let cancelled = false;
    let hasInteracted = false;

    const markInteracted = () => {
      hasInteracted = true;
    };

    window.addEventListener('scroll', markInteracted, { passive: true, once: true });
    window.addEventListener('pointerdown', markInteracted, { passive: true, once: true });

    const dwellTimer = window.setTimeout(() => {
      if (cancelled) return;
      if (hasInteracted) {
        setIsOpen(true);
      } else {
        const showOnFirstMove = () => {
          if (!cancelled) setIsOpen(true);
        };
        window.addEventListener('scroll', showOnFirstMove, { passive: true, once: true });
        window.addEventListener('pointerdown', showOnFirstMove, { passive: true, once: true });
      }
    }, 10000);

    return () => {
      cancelled = true;
      window.clearTimeout(dwellTimer);
      window.removeEventListener('scroll', markInteracted);
      window.removeEventListener('pointerdown', markInteracted);
    };
  }, [authLoading, user, pathname]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        dismissPopup('dismissed');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  const dismissPopup = (reason: 'dismissed' | 'claimed') => {
    try {
      window.localStorage.setItem(WELCOME_POPUP_STORAGE_KEY, reason);
    } catch {
      // Ignore storage errors
    }
    setIsOpen(false);
  };

  const handleClaimSignup = () => {
    dismissPopup('claimed');
    navigate('/register');
  };

  if (!isOpen || user) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-6 bg-brand-charcoal/65 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-offer-heading"
    >
      {/* Click outside to dismiss */}
      <div
        className="fixed inset-0"
        onClick={() => dismissPopup('dismissed')}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-[400px] sm:max-w-[780px] max-h-[92dvh] overflow-y-auto bg-brand-ivory border border-brand-gold/75 shadow-[0_28px_70px_rgba(41,35,33,0.38)]">
        {/* Subtle inset atelier gold hairline frame */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-2 sm:inset-2.5 border border-brand-gold/35 z-20"
        />

        {/* Accessible 44x44px Close Button */}
        <button
          type="button"
          onClick={() => dismissPopup('dismissed')}
          aria-label="Close welcome offer"
          className="absolute top-3 right-3 z-30 w-11 h-11 flex items-center justify-center bg-brand-ivory/95 text-brand-charcoal hover:text-brand-burgundy sm:bg-brand-burgundy/90 sm:text-brand-ivory sm:hover:text-brand-gold border border-brand-gold/55 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 sm:grid-cols-12 items-stretch">
          {/* HERO GARMENT CUTOUT PANEL — Top on mobile, Left on tablet/desktop */}
          <div className="sm:col-span-5 relative flex flex-col items-center justify-center bg-gradient-to-b from-brand-ivory via-brand-ivory to-brand-stone/70 px-6 pt-6 pb-4 sm:py-9 sm:px-6 overflow-hidden">
            {/* Subtle decorative gold arch & filigree rules */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-7 top-6 bottom-5 sm:inset-x-6 sm:top-7 sm:bottom-7 rounded-t-full border border-brand-gold/35"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-4 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rotate-45 bg-brand-gold/70"
            />

            {/* Floating Dress Image (Transparent WebP/PNG cutout, object-contain, never cropped) */}
            <div className="relative z-10 w-full h-[215px] min-[390px]:h-[245px] sm:h-[360px] md:h-[400px] flex items-center justify-center">
              {!imageError ? (
                <picture className="h-full w-full flex items-center justify-center">
                  <source
                    srcSet="/src/assets/images/welcome_burgundy_dress_cutout.webp"
                    type="image/webp"
                  />
                  <img
                    src="/src/assets/images/welcome_burgundy_dress_cutout.png"
                    alt={`${siteConfig.brandName} deep wine burgundy ethnic dress with antique gold embroidery`}
                    referrerPolicy="no-referrer"
                    onError={() => setImageError(true)}
                    className="max-h-full max-w-full w-auto h-full object-contain drop-shadow-[0_18px_22px_rgba(41,35,33,0.22)] select-none"
                  />
                </picture>
              ) : (
                <svg
                  viewBox="0 0 180 280"
                  className="max-h-full max-w-full w-auto h-full drop-shadow-[0_18px_22px_rgba(41,35,33,0.2)]"
                  role="img"
                  aria-label="Burgundy and antique gold Anarkali silhouette"
                >
                  <path
                    d="M66 24 L90 46 L114 24 L132 34 L144 96 L124 98 L118 68 L114 106 L154 252 Q90 268 26 252 L66 106 L62 68 L56 98 L36 96 L48 34 Z"
                    fill="#54151E"
                    stroke="#B08A4A"
                    strokeWidth="2"
                  />
                  <path
                    d="M66 106 L114 106 M34 232 Q90 246 146 232 M66 24 L90 54 L114 24"
                    fill="none"
                    stroke="#B08A4A"
                    strokeWidth="2.5"
                  />
                </svg>
              )}
            </div>

            {/* Natural floating ground shadow */}
            <div
              aria-hidden="true"
              className="relative z-0 w-28 sm:w-36 h-2.5 rounded-[100%] bg-brand-charcoal/20 blur-[6px] -mt-1"
            />
          </div>

          {/* PROMOTIONAL OFFER SECTION — Deep Wine Burgundy */}
          <div className="sm:col-span-7 bg-brand-burgundy text-brand-ivory px-5 py-6 sm:p-8 md:p-10 flex flex-col justify-center text-center sm:text-left border-t sm:border-t-0 sm:border-l border-brand-gold/45">
            <div className="flex items-center justify-center sm:justify-start gap-2.5">
              <span aria-hidden="true" className="w-6 h-px bg-brand-gold" />
              <p className="text-[11px] uppercase tracking-[0.2em] text-brand-gold font-semibold">
                A SPECIAL WELCOME GIFT
              </p>
              <span aria-hidden="true" className="w-6 h-px bg-brand-gold sm:hidden" />
            </div>

            <h2
              id="welcome-offer-heading"
              className="font-editorial text-3xl min-[390px]:text-4xl sm:text-[44px] font-medium text-brand-ivory leading-[1.06] mt-3 text-balance"
            >
              GET 10% OFF
            </h2>
            <p className="text-sm sm:text-base uppercase tracking-[0.22em] text-brand-gold font-semibold mt-1.5">
              YOUR FIRST ORDER
            </p>

            <p className="text-sm text-brand-ivory/90 leading-relaxed mt-3.5 sm:mt-4 max-w-md mx-auto sm:mx-0">
              Join the House of Rutu family and enjoy an exclusive welcome gift.
            </p>

            <div className="mt-5 sm:mt-6 space-y-3">
              <button
                type="button"
                onClick={handleClaimSignup}
                className="w-full min-h-[48px] px-5 py-3.5 bg-brand-gold text-brand-charcoal hover:bg-brand-ivory hover:text-brand-burgundy text-xs font-semibold uppercase tracking-[0.14em] transition-colors inline-flex items-center justify-center gap-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold"
              >
                <span>SIGN UP &amp; CLAIM YOUR 10% OFF</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>

              <p className="text-xs text-brand-ivory/80 leading-relaxed">
                Your welcome discount is automatically applied at checkout.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
