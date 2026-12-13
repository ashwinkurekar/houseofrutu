import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowRight, X } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { siteConfig } from '@/src/config/siteConfig';
import { useAuth } from '@/src/context/AuthContext';
import { fetchCustomerOrders } from '@/src/services/storefrontService';

const WELCOME_POPUP_SESSION_KEY = 'houseofrutu_welcome_popup_session_v1';
const WELCOME_REDEEMED_USERS_KEY = 'houseofrutu_welcome_redeemed_users_v1';
const WELCOME_REDEEMED_GUEST_KEY = 'houseofrutu_welcome_redeemed_guest_v1';
const POPUP_SHOW_DELAY_MS = 350;

const EXCLUDED_ROUTES = new Set([
  '/login',
  '/register',
  '/forgot-password',
  '/reset-password',
  '/auth/callback',
  '/checkout',
  '/admin',
]);

// In-memory fallbacks ensure session dismissal & redemption checks work even if storage is blocked
let sessionDismissedFallback = false;
let guestRedeemedFallback = false;
const redeemedUserIdsFallback = new Set<string>();

function safeSessionGet(key: string): string | null {
  try {
    return window.sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSessionSet(key: string, value: string): void {
  try {
    window.sessionStorage.setItem(key, value);
  } catch {
    // Ignore storage access or quota errors
  }
}

function safeLocalGet(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeLocalSet(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage access or quota errors
  }
}

function isDismissedThisSession(): boolean {
  if (sessionDismissedFallback) return true;
  return Boolean(safeSessionGet(WELCOME_POPUP_SESSION_KEY));
}

function markDismissedThisSession(reason: 'dismissed' | 'claimed'): void {
  sessionDismissedFallback = true;
  safeSessionSet(WELCOME_POPUP_SESSION_KEY, reason);
}

function getRedeemedUserIds(): Set<string> {
  const merged = new Set(redeemedUserIdsFallback);
  const raw = safeLocalGet(WELCOME_REDEEMED_USERS_KEY);
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        for (const id of parsed) {
          if (typeof id === 'string' && id) merged.add(id);
        }
      }
    } catch {
      // Ignore malformed JSON
    }
  }
  return merged;
}

function markUserRedeemed(userId: string): void {
  redeemedUserIdsFallback.add(userId);
  const next = Array.from(getRedeemedUserIds());
  safeLocalSet(WELCOME_REDEEMED_USERS_KEY, JSON.stringify(next));
}

function isGuestMarkedRedeemed(): boolean {
  if (guestRedeemedFallback) return true;
  return safeLocalGet(WELCOME_REDEEMED_GUEST_KEY) === '1';
}

function markGuestRedeemed(): void {
  guestRedeemedFallback = true;
  safeLocalSet(WELCOME_REDEEMED_GUEST_KEY, '1');
}

export function WelcomeOfferPopup() {
  const { user, loading: authLoading } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const [isOpen, setIsOpen] = useState(false);
  const [imageError, setImageError] = useState(false);
  const mountTimeRef = useRef<number>(Date.now());

  const dismissPopup = useCallback((reason: 'dismissed' | 'claimed' = 'dismissed') => {
    markDismissedThisSession(reason);
    setIsOpen(false);
  }, []);

  // Track completed orders when visiting order confirmation
  useEffect(() => {
    if (pathname.startsWith('/order-confirmation')) {
      markGuestRedeemed();
      if (user?.id) {
        markUserRedeemed(user.id);
      }
    }
  }, [pathname, user?.id]);

  // Immediate eligibility evaluation & prompt display (300-500ms after load)
  useEffect(() => {
    if (EXCLUDED_ROUTES.has(pathname) || pathname.startsWith('/order-confirmation')) {
      setIsOpen(false);
      return;
    }

    if (isDismissedThisSession()) {
      setIsOpen(false);
      return;
    }

    // Wait for auth initialization so logged-in discount eligibility can be verified first
    if (authLoading) {
      return;
    }

    let cancelled = false;
    let openTimer: number | undefined;

    const scheduleOpen = () => {
      if (cancelled || isDismissedThisSession()) return;
      const elapsed = Date.now() - mountTimeRef.current;
      const remainingDelay = Math.max(0, POPUP_SHOW_DELAY_MS - elapsed);

      openTimer = window.setTimeout(() => {
        if (!cancelled && !isDismissedThisSession()) {
          setIsOpen(true);
        }
      }, remainingDelay);
    };

    if (user) {
      // Logged-in visitor: verify first-order discount eligibility before showing
      if (getRedeemedUserIds().has(user.id)) {
        setIsOpen(false);
        return;
      }

      (async () => {
        try {
          const { orders, tablesReady } = await fetchCustomerOrders(user.id);
          if (cancelled) return;

          const hasRedeemedFirstOrder =
            tablesReady &&
            orders.some(
              (ord) =>
                ord.paymentStatus === 'paid' ||
                ord.orderStatus === 'confirmed' ||
                ord.orderStatus === 'packed' ||
                ord.orderStatus === 'shipped' ||
                ord.orderStatus === 'delivered'
            );

          if (hasRedeemedFirstOrder) {
            markUserRedeemed(user.id);
            markGuestRedeemed();
            setIsOpen(false);
            return;
          }

          scheduleOpen();
        } catch {
          // On network error, fall back safely without crashing; show only if not locally marked redeemed
          if (!cancelled && !getRedeemedUserIds().has(user.id)) {
            scheduleOpen();
          }
        }
      })();
    } else {
      // Guest visitor: do not show again if they already registered & redeemed in this browser
      if (isGuestMarkedRedeemed()) {
        setIsOpen(false);
        return;
      }
      scheduleOpen();
    }

    return () => {
      cancelled = true;
      if (openTimer !== undefined) {
        window.clearTimeout(openTimer);
      }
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
  }, [isOpen, dismissPopup]);

  const handleClaimSignup = () => {
    dismissPopup('claimed');
    navigate(user ? '/shop' : '/register');
  };

  if (!isOpen || typeof document === 'undefined') return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center p-3 sm:p-6 bg-brand-charcoal/65 backdrop-blur-[2px]"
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

      <div className="relative z-10 w-full max-w-[400px] sm:max-w-[780px] max-h-[92dvh] overflow-y-auto overscroll-contain bg-brand-ivory border border-brand-gold/75 shadow-[0_28px_70px_rgba(41,35,33,0.38)]">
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
          <div className="sm:col-span-5 relative flex flex-col items-center justify-center bg-gradient-to-b from-brand-ivory via-brand-ivory to-brand-stone/70 px-5 pt-5 pb-3 sm:py-9 sm:px-6 overflow-hidden">
            {/* Subtle decorative gold arch & filigree rules */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-7 top-5 bottom-4 sm:inset-x-6 sm:top-7 sm:bottom-7 rounded-t-full border border-brand-gold/35"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-3.5 sm:top-4 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rotate-45 bg-brand-gold/70"
            />

            {/* Floating Dress Image (Transparent WebP/PNG cutout, object-contain, never cropped) */}
            <div className="relative z-10 w-full h-[195px] min-[375px]:h-[225px] min-[390px]:h-[245px] sm:h-[360px] md:h-[400px] flex items-center justify-center">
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
          <div className="sm:col-span-7 bg-brand-burgundy text-brand-ivory px-5 py-5 sm:p-8 md:p-10 flex flex-col justify-center text-center sm:text-left border-t sm:border-t-0 sm:border-l border-brand-gold/45">
            <div className="flex items-center justify-center sm:justify-start gap-2.5">
              <span aria-hidden="true" className="w-6 h-px bg-brand-gold" />
              <p className="text-[11px] uppercase tracking-[0.2em] text-brand-gold font-semibold">
                A SPECIAL WELCOME GIFT
              </p>
              <span aria-hidden="true" className="w-6 h-px bg-brand-gold sm:hidden" />
            </div>

            <h2
              id="welcome-offer-heading"
              className="font-editorial text-3xl min-[390px]:text-4xl sm:text-[44px] font-medium text-brand-ivory leading-[1.06] mt-2.5 sm:mt-3 text-balance"
            >
              GET 10% OFF
            </h2>
            <p className="text-sm sm:text-base uppercase tracking-[0.22em] text-brand-gold font-semibold mt-1.5">
              YOUR FIRST ORDER
            </p>

            <p className="text-sm text-brand-ivory/90 leading-relaxed mt-3 sm:mt-4 max-w-md mx-auto sm:mx-0">
              Join the House of Rutu family and enjoy an exclusive welcome gift.
            </p>

            <div className="mt-4 sm:mt-6 space-y-2.5 sm:space-y-3">
              <button
                type="button"
                onClick={handleClaimSignup}
                className="w-full min-h-[48px] px-5 py-3.5 bg-brand-gold text-brand-charcoal hover:bg-brand-ivory hover:text-brand-burgundy text-xs font-semibold uppercase tracking-[0.14em] transition-colors inline-flex items-center justify-center gap-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold"
              >
                <span>
                  {user ? 'SHOP & CLAIM YOUR 10% OFF' : 'SIGN UP & CLAIM YOUR 10% OFF'}
                </span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>

              <p className="text-xs text-brand-ivory/80 leading-relaxed">
                Your welcome discount is automatically applied at checkout.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
