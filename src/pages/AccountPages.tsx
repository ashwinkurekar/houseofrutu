import { useEffect, useState } from 'react';
import {
  Heart,
  LogOut,
  MapPin,
  MessageCircle,
  Package,
  Plus,
  ShoppingBag,
  Trash2,
  User,
} from 'lucide-react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { PageMeta } from '@/src/components/PageMeta';
import { CustomerOrderRequestsPanel } from '@/src/components/CustomerOrderRequestsPanel';
import { formatINR, siteConfig } from '@/src/config/siteConfig';
import { useAuth } from '@/src/context/AuthContext';
import { useCart } from '@/src/context/CartContext';
import { useWishlist } from '@/src/context/WishlistContext';
import { fetchMyOrderRequests } from '@/src/services/orderRequestService';
import {
  deleteCustomerAddress,
  fetchCustomerAddresses,
  fetchCustomerOrders,
  saveCustomerAddress,
} from '@/src/services/storefrontService';
import { ORDER_STATUS_MESSAGES } from '@/src/services/brandTemplates';
import { buildSupportWhatsAppUrl } from '@/src/services/whatsappService';
import { OrderRecord, OrderRequestRecord, SavedAddress } from '@/src/types/store';

export function LoginPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTo = searchParams.get('redirect') || '/account';
  const { signIn, user, isConfigured } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      navigate(redirectTo, { replace: true });
    }
  }, [user, navigate, redirectTo]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (!password) {
      setErrorMsg('Please enter your password.');
      return;
    }

    setSubmitting(true);
    const { error } = await signIn(email, password);
    setSubmitting(false);

    if (error) {
      setErrorMsg(error);
      return;
    }
    navigate(redirectTo, { replace: true });
  };

  return (
    <div className="bg-brand-ivory py-10 sm:py-20 px-4">
      <PageMeta title={`Sign In — ${siteConfig.brandName}`} />
      <div className="max-w-md mx-auto bg-brand-stone/45 border border-brand-gold/40 rounded-[24px] p-5 sm:p-10 space-y-6">
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-brand-purple font-medium">
            {siteConfig.brandName}
          </p>
          <h1 className="font-editorial text-3xl font-medium text-brand-charcoal mt-1">
            Customer Sign In
          </h1>
        </div>

        {!isConfigured && (
          <p className="p-3 bg-brand-stone border border-brand-gold/40 rounded-[14px] text-xs text-brand-charcoal/80">
            Supabase environment variables are not configured. Please verify your Secrets panel.
          </p>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-brand-purple mb-1">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full min-h-[44px] px-4 py-2.5 bg-brand-ivory border border-brand-charcoal/20 rounded-[16px] focus:border-brand-purple text-sm focus:outline-none"
            />
          </div>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
              <label className="text-xs font-medium text-brand-purple">Password</label>
              <Link
                to="/forgot-password"
                className="text-xs text-brand-charcoal/70 hover:text-brand-purple underline underline-offset-4"
              >
                Forgot password?
              </Link>
            </div>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full min-h-[44px] px-4 py-2.5 bg-brand-ivory border border-brand-charcoal/20 rounded-[16px] focus:border-brand-purple text-sm focus:outline-none"
            />
          </div>

          {errorMsg && (
            <p className="p-3 bg-brand-purple/8 border border-brand-purple/40 rounded-[14px] text-xs text-brand-purple">
              {errorMsg}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full min-h-[46px] py-3.5 bg-brand-purple text-brand-ivory text-xs font-semibold uppercase tracking-[0.14em] rounded-full hover:bg-brand-purple-hover disabled:opacity-60 transition-colors"
          >
            {submitting ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        <div className="pt-4 border-t border-brand-stone flex flex-wrap items-center justify-between gap-2 text-xs text-brand-charcoal/80">
          <span>New to {siteConfig.brandName}?</span>
          <Link
            to={`/register${redirectTo !== '/account' ? `?redirect=${encodeURIComponent(redirectTo)}` : ''}`}
            className="font-semibold text-brand-purple underline underline-offset-4"
          >
            Create an Account
          </Link>
        </div>
      </div>
    </div>
  );
}

export function RegisterPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTo = searchParams.get('redirect') || '/account';
  const { signUp } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [marketingConsent, setMarketingConsent] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!name.trim()) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    const { error, needsEmailConfirmation } = await signUp(
      name,
      email,
      password,
      marketingConsent
    );
    setSubmitting(false);

    if (error) {
      setErrorMsg(error);
      return;
    }

    if (needsEmailConfirmation) {
      setSuccessMsg(
        'Account created. Please check your email inbox to confirm your email address, then sign in.'
      );
    } else {
      navigate(redirectTo, { replace: true });
    }
  };

  return (
    <div className="bg-brand-ivory py-10 sm:py-20 px-4">
      <PageMeta title={`Create Account — ${siteConfig.brandName}`} />
      <div className="max-w-md mx-auto bg-brand-stone/45 border border-brand-gold/40 rounded-[24px] p-5 sm:p-10 space-y-6">
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-brand-purple font-medium">
            {siteConfig.brandName}
          </p>
          <h1 className="font-editorial text-3xl font-medium text-brand-charcoal mt-1">
            Create Account
          </h1>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-brand-purple mb-1">
              Full Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your full name"
              className="w-full min-h-[44px] px-4 py-2.5 bg-brand-ivory border border-brand-charcoal/20 rounded-[16px] focus:border-brand-purple text-sm focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-brand-purple mb-1">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full min-h-[44px] px-4 py-2.5 bg-brand-ivory border border-brand-charcoal/20 rounded-[16px] focus:border-brand-purple text-sm focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-brand-purple mb-1">
              Password (minimum 6 characters)
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Create a secure password"
              className="w-full min-h-[44px] px-4 py-2.5 bg-brand-ivory border border-brand-charcoal/20 rounded-[16px] focus:border-brand-purple text-sm focus:outline-none"
            />
          </div>

          <label className="flex items-start gap-2.5 text-xs text-brand-charcoal/80 leading-relaxed cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={marketingConsent}
              onChange={(e) => setMarketingConsent(e.target.checked)}
              className="mt-0.5 accent-brand-purple"
            />
            <span>
              Optional: Send me occasional news, seasonal edits, and promotional offers from {siteConfig.brandName}. You can opt out anytime. (Account creation does not require this.)
            </span>
          </label>

          <p className="text-[11px] text-brand-charcoal/70 leading-relaxed">
            By creating an account, you acknowledge our{' '}
            <Link to="/terms-and-conditions" className="text-brand-purple underline underline-offset-4">
              Terms &amp; Conditions
            </Link>{' '}
            and{' '}
            <Link to="/privacy-policy" className="text-brand-purple underline underline-offset-4">
              Privacy Policy
            </Link>
            .
          </p>

          {errorMsg && (
            <p className="p-3 bg-brand-purple/8 border border-brand-purple/40 rounded-[14px] text-xs text-brand-purple">
              {errorMsg}
            </p>
          )}
          {successMsg && (
            <p className="p-3 bg-brand-stone border border-brand-gold rounded-[14px] text-xs text-brand-charcoal">
              {successMsg}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full min-h-[46px] py-3.5 bg-brand-purple text-brand-ivory text-xs font-semibold uppercase tracking-[0.14em] rounded-full hover:bg-brand-purple-hover disabled:opacity-60 transition-colors"
          >
            {submitting ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <div className="pt-4 border-t border-brand-stone flex flex-wrap items-center justify-between gap-2 text-xs text-brand-charcoal/80">
          <span>Already have an account?</span>
          <Link to="/login" className="font-semibold text-brand-purple underline underline-offset-4">
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}

export function ForgotPasswordPage() {
  const { requestPasswordReset } = useAuth();
  const [email, setEmail] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [sentMsg, setSentMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSentMsg('');

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }

    setSubmitting(true);
    const { error } = await requestPasswordReset(email);
    setSubmitting(false);

    if (error) {
      setErrorMsg(error);
      return;
    }

    setSentMsg(
      'If an account exists for that email, a password reset link has been sent to your inbox.'
    );
  };

  return (
    <div className="bg-brand-ivory py-10 sm:py-20 px-4">
      <PageMeta title={`Reset Password — ${siteConfig.brandName}`} />
      <div className="max-w-md mx-auto bg-brand-stone/45 border border-brand-gold/40 rounded-[24px] p-5 sm:p-10 space-y-6">
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-brand-purple font-medium">
            {siteConfig.brandName}
          </p>
          <h1 className="font-editorial text-3xl font-medium text-brand-charcoal mt-1">
            Forgot Password
          </h1>
          <p className="text-xs text-brand-charcoal/80 mt-2">
            Enter your registered email address and we will send a secure password reset link.
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-brand-purple mb-1">
              Registered Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full min-h-[44px] px-4 py-2.5 bg-brand-ivory border border-brand-charcoal/20 rounded-[16px] focus:border-brand-purple text-sm focus:outline-none"
            />
          </div>

          {errorMsg && (
            <p className="p-3 bg-brand-purple/8 border border-brand-purple/40 rounded-[14px] text-xs text-brand-purple">
              {errorMsg}
            </p>
          )}
          {sentMsg && (
            <p className="p-3 bg-brand-stone border border-brand-gold rounded-[14px] text-xs text-brand-charcoal">
              {sentMsg}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full min-h-[46px] py-3.5 bg-brand-purple text-brand-ivory text-xs font-semibold uppercase tracking-[0.14em] rounded-full hover:bg-brand-purple-hover disabled:opacity-60 transition-colors"
          >
            {submitting ? 'Sending Link...' : 'Send Reset Link'}
          </button>
        </form>

        <div className="pt-4 border-t border-brand-stone text-xs">
          <Link to="/login" className="font-semibold text-brand-purple underline underline-offset-4">
            Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}

export function ResetPasswordPage() {
  const navigate = useNavigate();
  const { updatePassword } = useAuth();
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [doneMsg, setDoneMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (newPassword.length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }
    const { error } = await updatePassword(newPassword);
    if (error) {
      setErrorMsg(error);
      return;
    }
    setDoneMsg('Password updated successfully. Redirecting to your account...');
    window.setTimeout(() => navigate('/account'), 1500);
  };

  return (
    <div className="bg-brand-ivory py-10 sm:py-20 px-4">
      <PageMeta title={`Set New Password — ${siteConfig.brandName}`} />
      <div className="max-w-md mx-auto bg-brand-stone/45 border border-brand-gold/40 rounded-[24px] p-5 sm:p-10 space-y-6">
        <h1 className="font-editorial text-3xl font-medium text-brand-charcoal">
          Set New Password
        </h1>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-brand-purple mb-1">
              New Password
            </label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full min-h-[44px] px-4 py-2.5 bg-brand-ivory border border-brand-charcoal/20 rounded-[16px] focus:border-brand-purple focus:outline-none text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-brand-purple mb-1">
              Confirm Password
            </label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full min-h-[44px] px-4 py-2.5 bg-brand-ivory border border-brand-charcoal/20 rounded-[16px] focus:border-brand-purple focus:outline-none text-sm"
            />
          </div>
          {errorMsg && <p className="text-xs text-brand-purple">{errorMsg}</p>}
          {doneMsg && <p className="text-xs text-[#3C6E47]">{doneMsg}</p>}
          <button
            type="submit"
            className="w-full min-h-[46px] py-3.5 bg-brand-purple text-brand-ivory text-xs font-semibold uppercase tracking-[0.14em] rounded-full hover:bg-brand-purple-hover transition-colors"
          >
            Update Password
          </button>
        </form>
      </div>
    </div>
  );
}

type AccountTab = 'orders' | 'addresses' | 'profile';

export function MyAccountPage() {
  const { user, session, profile, isAdmin, loading, signOut, updateProfile } = useAuth();
  const { itemCount, estimatedTotal } = useCart();
  const { wishlistCount } = useWishlist();

  const [activeTab, setActiveTab] = useState<AccountTab>('orders');
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [ordersTablesReady, setOrdersTablesReady] = useState<boolean>(true);
  const [orderRequests, setOrderRequests] = useState<OrderRequestRecord[]>([]);
  const [requestsTablesReady, setRequestsTablesReady] = useState<boolean>(false);
  const [addresses, setAddresses] = useState<SavedAddress[]>([]);
  const [addressesTablesReady, setAddressesTablesReady] = useState<boolean>(true);

  const [fullNameInput, setFullNameInput] = useState('');
  const [phoneInput, setPhoneInput] = useState('');
  const [profileStatus, setProfileStatus] = useState('');

  const [showAddAddress, setShowAddAddress] = useState(false);
  const [addrLabel, setAddrLabel] = useState('Home');
  const [addrName, setAddrName] = useState('');
  const [addrPhone, setAddrPhone] = useState('');
  const [addrLine1, setAddrLine1] = useState('');
  const [addrCity, setAddrCity] = useState('');
  const [addrState, setAddrState] = useState('');
  const [addrPin, setAddrPin] = useState('');
  const [addrError, setAddrError] = useState('');

  useEffect(() => {
    if (!user) return;
    setFullNameInput(profile?.fullName ?? '');
    setPhoneInput(profile?.phone ?? '');
    setAddrName(profile?.fullName ?? '');
    setAddrPhone(profile?.phone ?? '');

    fetchCustomerOrders(user.id)
      .then(({ orders: list, tablesReady }) => {
        setOrders(list);
        setOrdersTablesReady(tablesReady);
      })
      .catch(() => setOrdersTablesReady(false));

    fetchCustomerAddresses(user.id)
      .then(({ addresses: list, tablesReady }) => {
        setAddresses(list);
        setAddressesTablesReady(tablesReady);
      })
      .catch(() => setAddressesTablesReady(false));

    if (session?.access_token) {
      fetchMyOrderRequests(session.access_token)
        .then(({ requests, tablesReady }) => {
          setOrderRequests(requests);
          setRequestsTablesReady(tablesReady);
        })
        .catch(() => setRequestsTablesReady(false));
    }
  }, [user, profile, session?.access_token]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileStatus('');
    const { error } = await updateProfile(fullNameInput, phoneInput);
    setProfileStatus(error ? error : 'Profile updated.');
  };

  const handleCreateAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddrError('');
    if (!user) return;
    if (
      !addrName.trim() ||
      !addrPhone.trim() ||
      !addrLine1.trim() ||
      !addrCity.trim() ||
      !addrState.trim() ||
      !/^\d{6}$/.test(addrPin.trim())
    ) {
      setAddrError('Please complete all address fields including a 6-digit PIN code.');
      return;
    }
    const { address, error } = await saveCustomerAddress(user.id, {
      label: addrLabel,
      recipientName: addrName,
      phone: addrPhone,
      addressLine1: addrLine1,
      addressLine2: '',
      city: addrCity,
      state: addrState,
      pinCode: addrPin,
      isDefault: addresses.length === 0,
    });
    if (error) {
      setAddrError(error);
      return;
    }
    if (address) {
      setAddresses((prev) => [address, ...prev]);
      setShowAddAddress(false);
      setAddrLine1('');
      setAddrCity('');
      setAddrState('');
      setAddrPin('');
    }
  };

  const handleRemoveAddress = async (id: string) => {
    const { error } = await deleteCustomerAddress(id);
    if (!error) {
      setAddresses((prev) => prev.filter((a) => a.id !== id));
    }
  };

  if (loading) {
    return (
      <div className="max-w-[1100px] mx-auto px-4 py-20 text-center text-sm text-brand-charcoal/70">
        Loading your account...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="bg-brand-ivory">
        <PageMeta title={`My Account — ${siteConfig.brandName}`} />
        <section className="bg-brand-stone border-b border-brand-gold/30">
          <div className="max-w-[1100px] mx-auto px-4 sm:px-6 lg:px-8 py-12 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-[11px] uppercase tracking-[0.18em] text-brand-purple font-medium">
                Customer Portal · {siteConfig.brandName}
              </p>
              <h1 className="font-editorial text-3xl sm:text-5xl font-medium text-brand-charcoal mt-1.5">
                My Account
              </h1>
            </div>
            <div className="flex items-center gap-3">
              <Link
                to="/login"
                className="px-5 py-2.5 bg-brand-purple text-brand-ivory text-xs font-semibold uppercase tracking-[0.12em] rounded-full hover:bg-brand-purple-hover transition-colors"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="px-5 py-2.5 border border-brand-purple text-brand-purple bg-brand-ivory text-xs font-semibold uppercase tracking-[0.12em] rounded-full hover:bg-brand-purple hover:text-brand-ivory transition-colors"
              >
                Register
              </Link>
            </div>
          </div>
        </section>

        <div className="max-w-[1100px] mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-2 gap-6">
          <Link
            to="/cart"
            className="p-6 bg-brand-stone border border-brand-gold/40 rounded-[20px] hover:border-brand-purple transition-colors space-y-2 block"
          >
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-brand-purple">
              <ShoppingBag className="w-4 h-4 text-brand-gold" />
              <span>Shopping Bag</span>
            </div>
            <p className="text-lg font-medium text-brand-charcoal tabular-nums">
              {itemCount} {itemCount === 1 ? 'Item' : 'Items'} · {formatINR(estimatedTotal)}
            </p>
            <p className="text-xs text-brand-purple underline underline-offset-4">
              Review Cart &amp; Proceed to Checkout
            </p>
          </Link>

          <Link
            to="/wishlist"
            className="p-6 bg-brand-stone border border-brand-gold/40 rounded-[20px] hover:border-brand-purple transition-colors space-y-2 block"
          >
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-brand-purple">
              <Heart className="w-4 h-4 text-brand-gold" />
              <span>Saved Wishlist</span>
            </div>
            <p className="text-lg font-medium text-brand-charcoal tabular-nums">
              {wishlistCount} {wishlistCount === 1 ? 'Piece' : 'Pieces'} Saved
            </p>
            <p className="text-xs text-brand-purple underline underline-offset-4">
              Open Wishlist
            </p>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-brand-ivory">
      <PageMeta title={`My Account — ${siteConfig.brandName}`} />

      <section className="bg-brand-stone border-b border-brand-gold/30">
        <div className="max-w-[1100px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="min-w-0">
            <p className="text-[11px] uppercase tracking-[0.18em] text-brand-purple font-medium">
              Welcome Back · {siteConfig.brandName}
            </p>
            <h1 className="font-editorial text-3xl sm:text-5xl font-medium text-brand-charcoal mt-1.5">
              {profile?.fullName || 'My Account'}
            </h1>
            <p className="text-xs text-brand-charcoal/70 mt-1 break-all sm:break-normal">{user.email}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 shrink-0">
            {isAdmin && (
              <Link
                to="/admin"
                className="px-4 py-2.5 min-h-[40px] inline-flex items-center justify-center border border-brand-purple text-brand-purple text-xs font-semibold uppercase tracking-[0.12em] rounded-full bg-brand-ivory hover:bg-brand-purple hover:text-brand-ivory transition-colors"
              >
                Admin Dashboard
              </Link>
            )}
            <button
              type="button"
              onClick={() => void signOut()}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[40px] bg-brand-purple text-brand-ivory text-xs font-semibold uppercase tracking-[0.12em] rounded-full hover:bg-brand-purple-hover transition-colors"
            >
              <LogOut className="w-3.5 h-3.5 text-brand-gold" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </section>

      <div className="max-w-[1100px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
        {/* Account Navigation Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-brand-stone pb-4">
          {[
            { id: 'orders' as AccountTab, label: 'Order History & Tracking', icon: Package },
            { id: 'addresses' as AccountTab, label: 'Saved Addresses', icon: MapPin },
            { id: 'profile' as AccountTab, label: 'Profile Settings', icon: User },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 min-h-[42px] flex-1 sm:flex-none text-xs font-medium border rounded-full transition-colors ${
                  activeTab === tab.id
                    ? 'bg-brand-purple text-brand-ivory border-brand-purple ring-1 ring-brand-gold/50'
                    : 'bg-brand-stone/50 text-brand-charcoal/80 border-brand-stone hover:border-brand-purple'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span className="whitespace-nowrap">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* ORDERS TAB */}
        {activeTab === 'orders' && (
          <div className="space-y-4">
            {!ordersTablesReady && (
              <p className="p-4 bg-brand-stone border border-brand-gold/40 rounded-[16px] text-xs text-brand-charcoal/80">
                The <code>orders</code> table has not been created in Supabase yet. Once you run the SQL migration, all website orders and tracking updates will appear here.
              </p>
            )}

            {ordersTablesReady && orders.length === 0 ? (
              <div className="p-8 sm:p-10 bg-brand-stone border border-brand-gold/40 rounded-[24px] text-center space-y-3">
                <p className="font-editorial text-2xl text-brand-charcoal">No orders placed yet</p>
                <p className="text-xs text-brand-charcoal/75">
                  Orders paid through website checkout will appear here with live tracking details.
                </p>
                <Link
                  to="/shop"
                  className="inline-block mt-2 px-6 py-3 bg-brand-purple text-brand-ivory text-xs font-semibold uppercase tracking-[0.14em] rounded-full hover:bg-brand-purple-hover transition-colors"
                >
                  Explore Storefront
                </Link>
              </div>
            ) : (
              orders.map((ord) => (
                <div key={ord.id} className="p-4 sm:p-6 bg-brand-stone/40 border border-brand-stone rounded-[20px] space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-brand-stone text-xs">
                    <div className="space-y-0.5 min-w-0">
                      <p className="font-semibold text-sm text-brand-charcoal">
                        Order #{ord.orderNumber}
                      </p>
                      <p className="text-brand-charcoal/65">
                        Placed on {new Date(ord.createdAt).toLocaleDateString('en-IN')}
                      </p>
                    </div>
                    <div className="sm:text-right tabular-nums space-y-0.5">
                      <p className="font-semibold text-sm text-brand-charcoal">
                        {formatINR(ord.totalAmount)}
                      </p>
                      <p className="text-brand-charcoal/80">
                        Status:{' '}
                        <strong className="text-brand-purple">
                          {ORDER_STATUS_MESSAGES[ord.orderStatus]?.label ||
                            ord.orderStatus.replace('_', ' ')}
                        </strong>{' '}
                        · Payment: <strong className="capitalize">{ord.paymentStatus}</strong>
                      </p>
                    </div>
                  </div>

                  {ORDER_STATUS_MESSAGES[ord.orderStatus]?.note && (
                    <p className="text-xs text-brand-charcoal/80 bg-brand-ivory/80 border border-brand-gold/30 rounded-[14px] p-3">
                      {ORDER_STATUS_MESSAGES[ord.orderStatus].note}
                    </p>
                  )}

                  {ord.trackingNumber && (
                    <div className="p-3 bg-brand-stone text-xs text-brand-charcoal break-all sm:break-normal border border-brand-gold/30 rounded-[14px]">
                      Tracking: <strong>{ord.courierName || 'Courier'}</strong> —{' '}
                      <span className="tabular-nums font-medium">{ord.trackingNumber}</span>
                    </div>
                  )}

                  <CustomerOrderRequestsPanel
                    order={ord}
                    requests={orderRequests.filter((r) => r.orderId === ord.id)}
                    accessToken={session?.access_token}
                    tablesReady={requestsTablesReady}
                    onRequestCreated={(newReq) =>
                      setOrderRequests((prev) => [newReq, ...prev])
                    }
                  />
                </div>
              ))
            )}
            {ordersTablesReady && orders.length > 0 && !requestsTablesReady && (
              <p className="p-3.5 bg-brand-stone border border-brand-gold/35 rounded-[14px] text-xs text-brand-charcoal/80">
                Online order request storage (cancellations, returns, exchanges, and damage reports) is not connected yet. Until enabled, please reach our support team via{' '}
                <Link to="/contact-us" className="text-brand-purple font-semibold underline underline-offset-4">
                  Contact Us
                </Link>{' '}
                or WhatsApp ({siteConfig.whatsapp.displayNumber}).
              </p>
            )}
          </div>
        )}

        {/* ADDRESSES TAB */}
        {activeTab === 'addresses' && (
          <div className="space-y-5">
            {!addressesTablesReady && (
              <p className="p-4 bg-brand-stone border border-brand-gold/40 rounded-[16px] text-xs text-brand-charcoal/80">
                The <code>addresses</code> table is not created in Supabase yet. Run the SQL migration to save delivery addresses to your account.
              </p>
            )}

            <div className="flex flex-wrap justify-between items-center gap-3">
              <h2 className="font-editorial text-2xl font-medium text-brand-charcoal">
                Saved Delivery Addresses
              </h2>
              <button
                type="button"
                onClick={() => setShowAddAddress((v) => !v)}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 min-h-[40px] bg-brand-purple text-brand-ivory text-xs font-medium rounded-full hover:bg-brand-purple-hover transition-colors"
              >
                <Plus className="w-3.5 h-3.5 text-brand-gold" />
                <span>Add Address</span>
              </button>
            </div>

            {showAddAddress && (
              <form
                onSubmit={handleCreateAddress}
                className="p-4 sm:p-6 bg-brand-stone border border-brand-gold/40 rounded-[20px] space-y-4 max-w-2xl"
              >
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    value={addrLabel}
                    onChange={(e) => setAddrLabel(e.target.value)}
                    placeholder="Label (Home/Work)"
                    className="min-h-[42px] px-4 py-2 bg-brand-ivory border border-brand-charcoal/20 rounded-[16px] text-sm focus:border-brand-purple focus:outline-none"
                  />
                  <input
                    type="text"
                    value={addrName}
                    onChange={(e) => setAddrName(e.target.value)}
                    placeholder="Recipient Name"
                    className="min-h-[42px] px-4 py-2 bg-brand-ivory border border-brand-charcoal/20 rounded-[16px] text-sm focus:border-brand-purple focus:outline-none"
                  />
                  <input
                    type="tel"
                    value={addrPhone}
                    onChange={(e) => setAddrPhone(e.target.value)}
                    placeholder="Mobile Number"
                    className="min-h-[42px] px-4 py-2 bg-brand-ivory border border-brand-charcoal/20 rounded-[16px] text-sm focus:border-brand-purple focus:outline-none"
                  />
                </div>
                <input
                  type="text"
                  value={addrLine1}
                  onChange={(e) => setAddrLine1(e.target.value)}
                  placeholder="Street Address, Flat/House No."
                  className="w-full min-h-[42px] px-4 py-2 bg-brand-ivory border border-brand-charcoal/20 rounded-[16px] text-sm focus:border-brand-purple focus:outline-none"
                />
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    value={addrCity}
                    onChange={(e) => setAddrCity(e.target.value)}
                    placeholder="City"
                    className="min-h-[42px] px-4 py-2 bg-brand-ivory border border-brand-charcoal/20 rounded-[16px] text-sm focus:border-brand-purple focus:outline-none"
                  />
                  <input
                    type="text"
                    value={addrState}
                    onChange={(e) => setAddrState(e.target.value)}
                    placeholder="State"
                    className="min-h-[42px] px-4 py-2 bg-brand-ivory border border-brand-charcoal/20 rounded-[16px] text-sm focus:border-brand-purple focus:outline-none"
                  />
                  <input
                    type="text"
                    maxLength={6}
                    value={addrPin}
                    onChange={(e) => setAddrPin(e.target.value)}
                    placeholder="6-digit PIN"
                    className="min-h-[42px] px-4 py-2 bg-brand-ivory border border-brand-charcoal/20 rounded-[16px] text-sm tabular-nums focus:border-brand-purple focus:outline-none"
                  />
                </div>
                {addrError && <p className="text-xs text-brand-purple">{addrError}</p>}
                <button
                  type="submit"
                  className="min-h-[42px] px-6 py-2.5 bg-brand-purple text-brand-ivory text-xs font-semibold uppercase tracking-[0.12em] rounded-full hover:bg-brand-purple-hover transition-colors"
                >
                  Save Address
                </button>
              </form>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {addresses.map((addr) => (
                <div
                  key={addr.id}
                  className="p-4 sm:p-5 bg-brand-stone/45 border border-brand-gold/30 rounded-[20px] flex justify-between items-start gap-3"
                >
                  <div className="text-sm space-y-1 min-w-0">
                    <p className="font-semibold text-brand-charcoal">
                      {addr.label} · {addr.recipientName}
                    </p>
                    <p className="text-xs text-brand-charcoal/80">
                      {addr.addressLine1}, {addr.city}, {addr.state} — {addr.pinCode}
                    </p>
                    <p className="text-xs text-brand-charcoal/65 tabular-nums">Phone: {addr.phone}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleRemoveAddress(addr.id)}
                    aria-label="Delete address"
                    className="w-9 h-9 rounded-full flex items-center justify-center text-brand-charcoal/55 hover:text-brand-purple hover:bg-brand-ivory transition-colors shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* PROFILE TAB */}
        {activeTab === 'profile' && (
          <form
            onSubmit={handleSaveProfile}
            className="max-w-lg p-5 sm:p-6 bg-brand-stone/45 border border-brand-gold/35 rounded-[20px] space-y-4"
          >
            <h2 className="font-editorial text-2xl font-medium text-brand-charcoal">
              Profile Information
            </h2>
            <div>
              <label className="block text-xs font-medium text-brand-purple mb-1">
                Full Name
              </label>
              <input
                type="text"
                value={fullNameInput}
                onChange={(e) => setFullNameInput(e.target.value)}
                className="w-full min-h-[44px] px-4 py-2.5 bg-brand-ivory border border-brand-charcoal/20 rounded-[16px] text-sm focus:border-brand-purple focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-brand-purple mb-1">
                Mobile Phone
              </label>
              <input
                type="tel"
                value={phoneInput}
                onChange={(e) => setPhoneInput(e.target.value)}
                placeholder="+91 ..."
                className="w-full min-h-[44px] px-4 py-2.5 bg-brand-ivory border border-brand-charcoal/20 rounded-[16px] text-sm focus:border-brand-purple focus:outline-none"
              />
            </div>
            {profileStatus && (
              <p className="text-xs font-medium text-brand-purple">{profileStatus}</p>
            )}
            <button
              type="submit"
              className="w-full sm:w-auto min-h-[44px] px-6 py-3 bg-brand-purple text-brand-ivory text-xs font-semibold uppercase tracking-[0.14em] rounded-full hover:bg-brand-purple-hover transition-colors"
            >
              Save Profile
            </button>
          </form>
        )}

        {/* WhatsApp Customer Support Footer Box */}
        <div className="p-5 sm:p-6 bg-brand-stone border border-brand-gold/40 rounded-[24px] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="min-w-0">
            <h2 className="font-editorial text-2xl font-medium text-brand-charcoal">
              Need Order Assistance or Sizing Help?
            </h2>
            <p className="text-xs text-brand-charcoal/80 mt-1">
              Message our customer support team on WhatsApp ({siteConfig.whatsapp.displayNumber}) with your website order number.
            </p>
          </div>
          <a
            href={buildSupportWhatsAppUrl(
              'Hello HOUSE OF RUTU support team, I need assistance with my account or website order.'
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-6 py-3 bg-brand-purple text-brand-ivory text-xs font-semibold uppercase tracking-[0.12em] rounded-full whitespace-nowrap shrink-0 hover:bg-brand-purple-hover transition-colors"
          >
            <MessageCircle className="w-4 h-4 shrink-0 text-brand-gold" />
            <span>WhatsApp Support</span>
          </a>
        </div>
      </div>
    </div>
  );
}
