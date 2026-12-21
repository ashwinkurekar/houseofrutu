import { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  CreditCard,
  Lock,
  MapPin,
  MessageCircle,
  ShieldCheck,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { PageMeta } from '@/src/components/PageMeta';
import { ProductVisual } from '@/src/components/ProductVisual';
import { formatINR, siteConfig } from '@/src/config/siteConfig';
import { useAuth } from '@/src/context/AuthContext';
import { useCart } from '@/src/context/CartContext';
import {
  fetchCustomerAddresses,
  saveCustomerAddress,
} from '@/src/services/storefrontService';
import { buildSupportWhatsAppUrl } from '@/src/services/whatsappService';
import { SavedAddress } from '@/src/types/store';

interface RazorpayWindow extends Window {
  Razorpay?: new (options: Record<string, unknown>) => {
    open: () => void;
    on: (event: string, handler: (resp: { error?: { description?: string } }) => void) => void;
  };
}

function loadRazorpayCheckoutScript(): Promise<boolean> {
  return new Promise((resolve) => {
    const win = window as RazorpayWindow;
    if (win.Razorpay) {
      resolve(true);
      return;
    }
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
    );
    if (existing) {
      existing.addEventListener('load', () => resolve(true));
      existing.addEventListener('error', () => resolve(false));
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export function CheckoutPage() {
  const navigate = useNavigate();
  const { user, session, profile, loading: authLoading } = useAuth();
  const {
    items,
    subtotal,
    estimatedShipping,
    estimatedTotal,
    clearCart,
  } = useCart();

  const [savedAddresses, setSavedAddresses] = useState<SavedAddress[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string>('new');
  const [saveNewAddress, setSaveNewAddress] = useState<boolean>(true);
  const [recipientName, setRecipientName] = useState('');
  const [phone, setPhone] = useState('');
  const [addressLine, setAddressLine] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [pinCode, setPinCode] = useState('');
  const [notes, setNotes] = useState('');

  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [gatewayStatus, setGatewayStatus] = useState<{
    ready: boolean;
    razorpayConfigured: boolean;
    serverSupabaseConfigured: boolean;
  } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');

  useEffect(() => {
    fetch('/api/checkout/status')
      .then((res) => res.json())
      .then((data) => setGatewayStatus(data))
      .catch(() => setGatewayStatus(null));
  }, []);

  useEffect(() => {
    if (!user) return;
    if (profile) {
      setRecipientName((prev) => prev || profile.fullName);
      setPhone((prev) => prev || profile.phone);
    }

    fetchCustomerAddresses(user.id)
      .then(({ addresses }) => {
        setSavedAddresses(addresses);
        if (addresses.length > 0) {
          const def = addresses.find((a) => a.isDefault) ?? addresses[0];
          setSelectedAddressId(def.id);
        }
      })
      .catch(() => {
        setSavedAddresses([]);
      });
  }, [user, profile]);

  const activeSavedAddress = savedAddresses.find((a) => a.id === selectedAddressId);

  const handlePayNow = async (e: React.FormEvent) => {
    e.preventDefault();
    setCheckoutError('');

    if (!user || !session?.access_token) {
      navigate('/login?redirect=/checkout');
      return;
    }

    let shippingPayload = {
      recipientName: '',
      phone: '',
      addressLine: '',
      city: '',
      state: '',
      pinCode: '',
      notes: notes.trim(),
    };

    if (selectedAddressId !== 'new' && activeSavedAddress) {
      shippingPayload = {
        recipientName: activeSavedAddress.recipientName,
        phone: activeSavedAddress.phone,
        addressLine: [
          activeSavedAddress.addressLine1,
          activeSavedAddress.addressLine2,
        ]
          .filter(Boolean)
          .join(', '),
        city: activeSavedAddress.city,
        state: activeSavedAddress.state,
        pinCode: activeSavedAddress.pinCode,
        notes: notes.trim(),
      };
    } else {
      const nextErrors: Record<string, string> = {};
      if (!recipientName.trim()) nextErrors.recipientName = 'Recipient name is required.';
      if (phone.replace(/\D/g, '').length < 10) {
        nextErrors.phone = 'Valid 10-digit mobile number is required.';
      }
      if (!addressLine.trim()) nextErrors.addressLine = 'Delivery address is required.';
      if (!city.trim()) nextErrors.city = 'City is required.';
      if (!stateName.trim()) nextErrors.state = 'State is required.';
      if (!/^\d{6}$/.test(pinCode.trim())) {
        nextErrors.pinCode = 'Valid 6-digit PIN code is required.';
      }

      setFormErrors(nextErrors);
      if (Object.keys(nextErrors).length > 0) return;

      shippingPayload = {
        recipientName: recipientName.trim(),
        phone: phone.trim(),
        addressLine: addressLine.trim(),
        city: city.trim(),
        state: stateName.trim(),
        pinCode: pinCode.trim(),
        notes: notes.trim(),
      };
    }

    setSubmitting(true);

    try {
      if (selectedAddressId === 'new' && saveNewAddress) {
        await saveCustomerAddress(user.id, {
          label: 'Delivery',
          recipientName: shippingPayload.recipientName,
          phone: shippingPayload.phone,
          addressLine1: shippingPayload.addressLine,
          addressLine2: '',
          city: shippingPayload.city,
          state: shippingPayload.state,
          pinCode: shippingPayload.pinCode,
          isDefault: savedAddresses.length === 0,
        });
      }

      const createRes = await fetch('/api/checkout/create-order', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          shipping: shippingPayload,
          items: items.map((item) => ({
            productId: item.productId,
            selectedSize: item.selectedSize,
            selectedColorName: item.selectedColor.name,
            quantity: item.quantity,
          })),
        }),
      });

      const orderData = await createRes.json();
      if (!createRes.ok) {
        setCheckoutError(
          orderData.message ||
            orderData.error ||
            'Unable to start online checkout right now.'
        );
        setSubmitting(false);
        return;
      }

      const scriptLoaded = await loadRazorpayCheckoutScript();
      const win = window as RazorpayWindow;
      if (!scriptLoaded || !win.Razorpay) {
        setCheckoutError(
          'Unable to load Razorpay Checkout script. Please check your connection and try again.'
        );
        setSubmitting(false);
        return;
      }

      const rzp = new win.Razorpay({
        key: orderData.razorpayKeyId,
        amount: orderData.amountPaise,
        currency: orderData.currency,
        name: siteConfig.brandName,
        description: `Order ${orderData.orderNumber}`,
        order_id: orderData.razorpayOrderId,
        prefill: {
          name: shippingPayload.recipientName,
          email: user.email ?? '',
          contact: shippingPayload.phone,
        },
        theme: {
          color: '#321A3D',
        },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          try {
            const verifyRes = await fetch('/api/checkout/verify-payment', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${session.access_token}`,
              },
              body: JSON.stringify(response),
            });
            const verifyData = await verifyRes.json();
            if (!verifyRes.ok || !verifyData.verified) {
              setCheckoutError(
                verifyData.error ||
                  'Payment verification failed on server. If funds were debited, contact support with your payment reference.'
              );
              setSubmitting(false);
              return;
            }
            clearCart();
            navigate(`/order-confirmation/${verifyData.orderNumber}`, {
              state: {
                orderNumber: verifyData.orderNumber,
                paymentId: response.razorpay_payment_id,
                totalAmount: estimatedTotal,
              },
            });
          } catch {
            setCheckoutError('Network error while verifying payment on server.');
            setSubmitting(false);
          }
        },
        modal: {
          ondismiss: () => {
            setSubmitting(false);
            setCheckoutError('Payment window was closed before completion.');
          },
        },
      });

      rzp.on('payment.failed', (resp) => {
        setSubmitting(false);
        setCheckoutError(
          resp.error?.description || 'Payment failed at gateway. Please try again.'
        );
      });

      rzp.open();
    } catch {
      setCheckoutError('Unexpected error initiating checkout. Please try again.');
      setSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="bg-brand-ivory py-20 px-4 text-center">
        <PageMeta title={`Checkout — ${siteConfig.brandName}`} />
        <h1 className="font-editorial text-4xl text-brand-charcoal">Your Shopping Bag is Empty</h1>
        <p className="text-sm text-brand-charcoal/75 mt-3">
          Add garments to your shopping bag before proceeding to checkout.
        </p>
        <Link
          to="/shop"
          className="mt-7 inline-flex items-center gap-2 px-7 py-3.5 bg-brand-purple text-brand-ivory text-xs font-semibold uppercase tracking-[0.14em] rounded-full hover:bg-brand-purple-hover transition-colors"
        >
          <span>Shop Collection</span>
          <ArrowRight className="w-4 h-4 text-brand-gold" />
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-brand-ivory">
      <PageMeta
        title={`Checkout — ${siteConfig.brandName}`}
        description={`Complete your ${siteConfig.brandName} order with transparent shipping, cancellation, return, and exchange policies.`}
      />

      <section className="bg-brand-stone border-b border-brand-gold/30">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <p className="text-[11px] uppercase tracking-[0.18em] text-brand-purple font-medium">
            {siteConfig.brandName} · Website Checkout
          </p>
          <h1 className="font-editorial text-3xl sm:text-5xl font-medium text-brand-charcoal mt-1.5">
            Secure Checkout
          </h1>
        </div>
      </section>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-12 items-start">
        {/* Left: Customer Auth + Delivery Address */}
        <div className="lg:col-span-7 space-y-6 sm:space-y-8 min-w-0">
          {gatewayStatus && !gatewayStatus.ready && (
            <div className="p-4 bg-brand-stone border border-brand-gold rounded-[16px] text-xs text-brand-charcoal flex items-start gap-3">
              <AlertCircle className="w-4 h-4 text-brand-purple shrink-0 mt-0.5" />
              <div className="space-y-1 min-w-0">
                <p className="font-semibold text-brand-charcoal">
                  Online Payment Gateway Pending Connection
                </p>
                <p className="text-brand-charcoal/80 leading-relaxed">
                  Online payment checkout is not live yet. Prepaid payment gateway integration and database configuration will be enabled before store launch. No charge will be processed here right now.
                </p>
              </div>
            </div>
          )}

          {!authLoading && !user ? (
            <div className="p-5 sm:p-8 bg-brand-stone border border-brand-gold/40 rounded-[24px] space-y-4">
              <h2 className="font-editorial text-2xl font-medium text-brand-charcoal">
                Sign In to Continue Checkout
              </h2>
              <p className="text-sm text-brand-charcoal/80">
                Every customer places orders through an authenticated {siteConfig.brandName} account so your delivery addresses, payment receipts, and tracking history remain private and accessible.
              </p>
              <div className="flex flex-col sm:flex-row flex-wrap gap-3 pt-2">
                <Link
                  to="/login?redirect=/checkout"
                  className="px-6 py-3.5 min-h-[44px] inline-flex items-center justify-center bg-brand-purple text-brand-ivory text-xs font-semibold uppercase tracking-[0.14em] rounded-full hover:bg-brand-purple-hover transition-colors"
                >
                  Sign In with Email
                </Link>
                <Link
                  to="/register?redirect=/checkout"
                  className="px-6 py-3.5 min-h-[44px] inline-flex items-center justify-center border border-brand-purple text-brand-purple text-xs font-semibold uppercase tracking-[0.14em] rounded-full bg-brand-ivory hover:bg-brand-purple hover:text-brand-ivory transition-colors"
                >
                  Create New Account
                </Link>
              </div>
            </div>
          ) : (
            <form id="checkout-form" onSubmit={handlePayNow} noValidate className="space-y-7">
              <div className="p-4 sm:p-5 bg-brand-stone border border-brand-gold/35 rounded-[20px] flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs uppercase tracking-[0.14em] text-brand-purple font-medium">
                    Signed-In Customer
                  </p>
                  <p className="text-sm font-medium text-brand-charcoal mt-0.5 break-all sm:break-normal">
                    {profile?.fullName || 'Customer'} · {user?.email}
                  </p>
                </div>
                <CheckCircle2 className="w-5 h-5 text-[#3C6E47] shrink-0" />
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-brand-purple" />
                  <h2 className="font-editorial text-2xl font-medium text-brand-charcoal">
                    1. Delivery Address
                  </h2>
                </div>

                {savedAddresses.length > 0 && (
                  <div className="space-y-3">
                    {savedAddresses.map((addr) => (
                      <label
                        key={addr.id}
                        className={`block p-4 border rounded-[18px] cursor-pointer transition-colors ${
                          selectedAddressId === addr.id
                            ? 'border-brand-gold ring-1 ring-brand-gold bg-brand-stone'
                            : 'border-brand-stone hover:border-brand-gold/60'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <input
                            type="radio"
                            name="savedAddress"
                            checked={selectedAddressId === addr.id}
                            onChange={() => setSelectedAddressId(addr.id)}
                            className="mt-1 accent-brand-purple"
                          />
                          <div className="text-sm">
                            <p className="font-semibold text-brand-charcoal">
                              {addr.label} · {addr.recipientName}
                            </p>
                            <p className="text-xs text-brand-charcoal/80 mt-0.5">
                              {addr.addressLine1}
                              {addr.addressLine2 ? `, ${addr.addressLine2}` : ''}, {addr.city},{' '}
                              {addr.state} — {addr.pinCode}
                            </p>
                            <p className="text-xs text-brand-charcoal/65 mt-0.5 tabular-nums">
                              Phone: {addr.phone}
                            </p>
                          </div>
                        </div>
                      </label>
                    ))}

                    <label
                      className={`block p-4 border rounded-[18px] cursor-pointer transition-colors ${
                        selectedAddressId === 'new'
                          ? 'border-brand-gold ring-1 ring-brand-gold bg-brand-stone'
                          : 'border-brand-stone'
                      }`}
                    >
                      <div className="flex items-center gap-3 text-sm font-medium text-brand-charcoal">
                        <input
                          type="radio"
                          name="savedAddress"
                          checked={selectedAddressId === 'new'}
                          onChange={() => setSelectedAddressId('new')}
                          className="accent-brand-purple"
                        />
                        <span>Use a new delivery address</span>
                      </div>
                    </label>
                  </div>
                )}

                {selectedAddressId === 'new' && (
                  <div className="p-4 sm:p-6 border border-brand-stone rounded-[20px] bg-brand-stone/35 space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-brand-purple mb-1">
                          Recipient Full Name *
                        </label>
                        <input
                          type="text"
                          value={recipientName}
                          onChange={(e) => setRecipientName(e.target.value)}
                          className="w-full min-h-[44px] px-4 py-2.5 bg-brand-ivory border border-brand-charcoal/20 rounded-[16px] focus:border-brand-purple focus:outline-none text-sm"
                        />
                        {formErrors.recipientName && (
                          <p className="text-xs text-brand-purple mt-1">
                            {formErrors.recipientName}
                          </p>
                        )}
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-brand-purple mb-1">
                          Mobile Number *
                        </label>
                        <input
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="10-digit mobile number"
                          className="w-full min-h-[44px] px-4 py-2.5 bg-brand-ivory border border-brand-charcoal/20 rounded-[16px] focus:border-brand-purple focus:outline-none text-sm tabular-nums"
                        />
                        {formErrors.phone && (
                          <p className="text-xs text-brand-purple mt-1">{formErrors.phone}</p>
                        )}
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-brand-purple mb-1">
                        Street Address *
                      </label>
                      <textarea
                        rows={2}
                        value={addressLine}
                        onChange={(e) => setAddressLine(e.target.value)}
                        placeholder="Flat / House No., Building, Street, Area"
                        className="w-full px-4 py-2.5 bg-brand-ivory border border-brand-charcoal/20 rounded-[16px] focus:border-brand-purple focus:outline-none text-sm"
                      />
                      {formErrors.addressLine && (
                        <p className="text-xs text-brand-purple mt-1">
                          {formErrors.addressLine}
                        </p>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-brand-purple mb-1">
                          City *
                        </label>
                        <input
                          type="text"
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          className="w-full px-4 py-2.5 bg-brand-ivory border border-brand-charcoal/20 rounded-[16px] focus:border-brand-purple focus:outline-none text-sm"
                        />
                        {formErrors.city && (
                          <p className="text-xs text-brand-purple mt-1">{formErrors.city}</p>
                        )}
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-brand-purple mb-1">
                          State *
                        </label>
                        <input
                          type="text"
                          value={stateName}
                          onChange={(e) => setStateName(e.target.value)}
                          className="w-full px-4 py-2.5 bg-brand-ivory border border-brand-charcoal/20 rounded-[16px] focus:border-brand-purple focus:outline-none text-sm"
                        />
                        {formErrors.state && (
                          <p className="text-xs text-brand-purple mt-1">{formErrors.state}</p>
                        )}
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-brand-purple mb-1">
                          PIN Code *
                        </label>
                        <input
                          type="text"
                          maxLength={6}
                          value={pinCode}
                          onChange={(e) => setPinCode(e.target.value)}
                          className="w-full px-4 py-2.5 bg-brand-ivory border border-brand-charcoal/20 rounded-[16px] focus:border-brand-purple focus:outline-none text-sm tabular-nums"
                        />
                        {formErrors.pinCode && (
                          <p className="text-xs text-brand-purple mt-1">{formErrors.pinCode}</p>
                        )}
                      </div>
                    </div>

                    <label className="inline-flex items-center gap-2 text-xs text-brand-charcoal/80">
                      <input
                        type="checkbox"
                        checked={saveNewAddress}
                        onChange={(e) => setSaveNewAddress(e.target.checked)}
                        className="accent-brand-purple"
                      />
                      <span>Save this address to my account for future orders</span>
                    </label>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-medium text-brand-purple mb-1">
                    Delivery Instructions (Optional)
                  </label>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Gate code, preferred delivery window, etc."
                    className="w-full px-4 py-2.5 bg-brand-ivory border border-brand-charcoal/20 rounded-[16px] focus:border-brand-purple focus:outline-none text-sm"
                  />
                </div>
              </div>
            </form>
          )}
        </div>

        {/* Right: Order Summary + Razorpay Online Payment */}
        <div className="lg:col-span-5 bg-brand-stone border border-brand-gold/40 rounded-[24px] p-5 sm:p-8 space-y-6 lg:sticky lg:top-24 min-w-0">
          <h2 className="font-editorial text-2xl font-medium text-brand-charcoal">
            2. Order Summary &amp; Payment
          </h2>

          <div className="divide-y divide-brand-charcoal/15 max-h-72 overflow-y-auto pr-1">
            {items.map((item) => (
              <div key={item.cartItemId} className="py-3 flex gap-3">
                <div className="w-14 aspect-[3/4] shrink-0 bg-brand-ivory rounded-[12px] overflow-hidden">
                  <ProductVisual
                    name={item.name}
                    primaryImage={item.primaryImage}
                    silhouette={item.silhouette}
                    patternType={item.patternType}
                    accentHex={item.selectedColor.hex || item.accentHex}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-editorial text-[16px] font-medium text-brand-charcoal truncate">{item.name}</p>
                  <p className="text-xs text-brand-charcoal/70">
                    {item.selectedSize} · {item.selectedColor.name} · Qty {item.quantity}
                  </p>
                </div>
                <p className="font-editorial text-[16px] font-semibold tabular-nums text-brand-charcoal shrink-0">
                  {formatINR(item.price * item.quantity)}
                </p>
              </div>
            ))}
          </div>

          <div className="space-y-2 text-sm pt-2 border-t border-brand-charcoal/15">
            <div className="flex justify-between text-brand-charcoal/80">
              <span>Subtotal</span>
              <span className="tabular-nums font-medium text-brand-charcoal">
                {formatINR(subtotal)}
              </span>
            </div>
            <div className="flex justify-between text-brand-charcoal/80">
              <span>Shipping</span>
              <span className="tabular-nums">
                {estimatedShipping === 0 ? 'FREE (₹0)' : formatINR(estimatedShipping)}
              </span>
            </div>
            <div className="flex justify-between pt-3 border-t border-brand-charcoal/15 text-base font-semibold text-brand-charcoal">
              <span>Total Payable</span>
              <span className="tabular-nums">{formatINR(estimatedTotal)}</span>
            </div>
          </div>

          {checkoutError && (
            <div
              role="alert"
              className="p-3.5 bg-brand-purple/8 border border-brand-purple/40 rounded-[14px] text-xs text-brand-purple"
            >
              {checkoutError}
            </div>
          )}

          {/* Pre-Order Policy Disclosures */}
          <div className="p-3.5 bg-brand-ivory border border-brand-gold/30 rounded-[16px] text-[11px] text-brand-charcoal/80 space-y-1.5 leading-relaxed">
            <p>
              <strong className="text-brand-charcoal">Shipping &amp; COD:</strong> Free shipping on orders {formatINR(siteConfig.shipping.freeShippingThreshold)}+ ({formatINR(siteConfig.shipping.standardShippingFee)} below). When Cash on Delivery is enabled, a separate {formatINR(siteConfig.shipping.codFee)} COD fee applies per order (below {formatINR(siteConfig.shipping.freeShippingThreshold)} + COD = {formatINR(siteConfig.shipping.standardShippingFee + siteConfig.shipping.codFee)} combined).
            </p>
            <p>
              <strong className="text-brand-charcoal">Cancellations &amp; Returns:</strong> Cancel before dispatch via My Orders. Refused/undelivered prepaid orders carry a single total {formatINR(siteConfig.shipping.refusedPrepaidCancellationFee)} fee (no separate shipping deduction). Regular items: {siteConfig.policies.regularReturnWindowDays}-day return. Sale items: non-returnable, 1 free size exchange per order. Report damaged/incorrect items within {siteConfig.policies.damageReportWindowHours} hours with evidence.
            </p>
            <p className="flex flex-wrap gap-x-2.5 gap-y-1 pt-0.5">
              <Link to="/terms-and-conditions" className="text-brand-purple underline underline-offset-4">
                Terms &amp; Conditions
              </Link>
              <Link to="/privacy-policy" className="text-brand-purple underline underline-offset-4">
                Privacy Policy
              </Link>
              <Link to="/shipping-policy" className="text-brand-purple underline underline-offset-4">
                Shipping Policy
              </Link>
              <Link to="/cancellation-policy" className="text-brand-purple underline underline-offset-4">
                Cancellation Policy
              </Link>
              <Link to="/returns-and-refund-policy" className="text-brand-purple underline underline-offset-4">
                Returns &amp; Refund Policy
              </Link>
            </p>
          </div>

          {user && (
            <button
              type="submit"
              form="checkout-form"
              disabled={submitting || !gatewayStatus?.ready}
              className="w-full min-h-[48px] py-3.5 sm:py-4 px-4 sm:px-6 bg-brand-purple text-brand-ivory text-xs font-semibold uppercase tracking-[0.12em] sm:tracking-[0.14em] rounded-full hover:bg-brand-purple-hover disabled:opacity-60 transition-colors inline-flex items-center justify-center gap-2 text-center"
            >
              <CreditCard className="w-4 h-4 shrink-0 text-brand-gold" />
              <span className="leading-snug">
                {submitting
                  ? 'Preparing Payment...'
                  : !gatewayStatus?.ready
                    ? 'Online Payment Not Enabled Yet'
                    : `Pay ${formatINR(estimatedTotal)} Online`}
              </span>
            </button>
          )}

          <div className="pt-2 space-y-2 text-xs text-brand-charcoal/70">
            <p className="flex items-center gap-2 text-brand-charcoal font-medium">
              <ShieldCheck className="w-4 h-4 text-[#3C6E47]" />
              <span>
                {gatewayStatus?.ready
                  ? 'Server-verified online checkout (UPI, Cards, NetBanking)'
                  : 'Online payment gateway will be connected before live launch'}
              </span>
            </p>
            <p className="flex items-center gap-2">
              <Lock className="w-3.5 h-3.5 text-brand-purple" />
              <span>Orders are confirmed only after payment verification completes.</span>
            </p>
            <a
              href={buildSupportWhatsAppUrl(
                'Hello HOUSE OF RUTU support, I need assistance during website checkout.'
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 pt-2 text-brand-purple underline underline-offset-4"
            >
              <MessageCircle className="w-3.5 h-3.5 text-brand-gold" />
              <span>Need help? Chat with Support on WhatsApp</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
