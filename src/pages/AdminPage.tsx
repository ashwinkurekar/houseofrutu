import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Boxes,
  CheckCircle2,
  ChevronDown,
  FolderTree,
  LayoutDashboard,
  Lock,
  LogOut,
  Menu,
  Package,
  Pencil,
  Plus,
  RefreshCw,
  RotateCcw,
  Settings,
  ShieldCheck,
  ShoppingCart,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageMeta } from '@/src/components/PageMeta';
import { formatINR, siteConfig } from '@/src/config/siteConfig';
import { useCatalog } from '@/src/context/AdminDemoContext';
import { useAuth } from '@/src/context/AuthContext';
import {
  demoAdminCategories,
  demoAdminCustomers,
  demoAdminOrders,
} from '@/src/data/adminDemoData';
import {
  fetchAdminCustomers,
  fetchAdminOrders,
  updateAdminOrderStatus,
  uploadProductImageToStorage,
} from '@/src/services/storefrontService';
import {
  AdminCustomerRecord,
  AdminOrderRecord,
  CategorySlug,
  OrderStatus,
  Product,
  StockStatus,
} from '@/src/types/store';

type AdminTab =
  | 'overview'
  | 'products'
  | 'add-product'
  | 'edit-product'
  | 'categories'
  | 'inventory'
  | 'orders'
  | 'customers'
  | 'settings';

const CATEGORY_LABEL_MAP: Record<CategorySlug, string> = {
  kurtis: 'Kurtis',
  dresses: 'Dresses',
  'co-ord-sets': 'Co-ord Sets',
  tops: 'Tops',
  bottoms: 'Bottoms',
  accessories: 'Accessories',
};

const ORDER_STATUS_OPTIONS: OrderStatus[] = [
  'pending_payment',
  'confirmed',
  'packed',
  'shipped',
  'delivered',
  'cancelled',
];

export function AdminPage() {
  const { user, profile, isAdmin, loading: authLoading, signOut } = useAuth();
  const {
    products,
    adminProducts,
    categories,
    supabaseConnected,
    tablesReady,
    categoriesTablesReady,
    catalogError,
    categoriesError,
    loadingCatalog,
    addProduct,
    updateProduct,
    deleteProduct,
    resetDemoCatalog,
    refreshAdminCatalog,
  } = useCatalog();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [mobileAdminMenuOpen, setMobileAdminMenuOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string>('');

  // Live Supabase orders & customers when tables exist
  const [orders, setOrders] = useState<AdminOrderRecord[]>(demoAdminOrders);
  const [ordersSource, setOrdersSource] = useState<'supabase' | 'demo'>('demo');
  const [customers, setCustomers] =
    useState<AdminCustomerRecord[]>(demoAdminCustomers);
  const [customersSource, setCustomersSource] = useState<'supabase' | 'demo'>(
    'demo'
  );
  const [gatewayStatus, setGatewayStatus] = useState<{
    ready: boolean;
    razorpayConfigured: boolean;
    serverSupabaseConfigured: boolean;
  } | null>(null);

  // Order editing modal/inline state
  const [editingOrderId, setEditingOrderId] = useState<string | null>(null);
  const [orderStatusDraft, setOrderStatusDraft] =
    useState<OrderStatus>('confirmed');
  const [courierDraft, setCourierDraft] = useState('');
  const [trackingDraft, setTrackingDraft] = useState('');
  const [savingOrder, setSavingOrder] = useState(false);

  // Form state for Add / Edit Product
  const [formName, setFormName] = useState('');
  const [formSku, setFormSku] = useState('');
  const [formCategory, setFormCategory] = useState<CategorySlug>('kurtis');
  const [formPrice, setFormPrice] = useState('1999');
  const [formOriginalPrice, setFormOriginalPrice] = useState('2499');
  const [formStockCount, setFormStockCount] = useState('20');
  const [formFabric, setFormFabric] = useState('100% Pure Cambric Cotton');
  const [formCare, setFormCare] = useState('Cold gentle hand wash separately.');
  const [formSizes, setFormSizes] = useState('XS, S, M, L, XL');
  const [formDescription, setFormDescription] = useState('');
  const [formColorName, setFormColorName] = useState('Warm Ivory');
  const [formColorHex, setFormColorHex] = useState('#EAE3D2');
  const [formPrimaryImage, setFormPrimaryImage] = useState('');
  const [formAdditionalImages, setFormAdditionalImages] = useState('');
  const [formImageFocalPosition, setFormImageFocalPosition] =
    useState('object-center');
  const [formIsNew, setFormIsNew] = useState(true);
  const [formIsBestSeller, setFormIsBestSeller] = useState(false);
  const [formIsTrending, setFormIsTrending] = useState(false);
  const [formIsActive, setFormIsActive] = useState(true);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [savingProduct, setSavingProduct] = useState(false);

  useEffect(() => {
    if (!isAdmin) return;

    void refreshAdminCatalog();

    fetch('/api/checkout/status')
      .then((res) => res.json())
      .then((data) => setGatewayStatus(data))
      .catch(() => setGatewayStatus(null));

    fetchAdminOrders().then(({ orders: liveOrders, tablesReady: ordersReady }) => {
      if (ordersReady) {
        setOrders(liveOrders);
        setOrdersSource('supabase');
      }
    });

    fetchAdminCustomers().then(({ customers: liveCustomers, tablesReady: custReady }) => {
      if (custReady) {
        setCustomers(liveCustomers);
        setCustomersSource('supabase');
      }
    });
  }, [isAdmin, refreshAdminCatalog]);

  if (authLoading) {
    return (
      <div className="bg-brand-ivory min-h-screen flex items-center justify-center p-6">
        <PageMeta title={`Admin — ${siteConfig.brandName}`} />
        <p className="text-sm text-brand-charcoal/70">Verifying administrator access...</p>
      </div>
    );
  }

  // Real Admin Auth Gate — never expose admin CRUD UI to unauthenticated or non-admin users
  if (!user || !isAdmin) {
    return (
      <div className="bg-brand-ivory min-h-screen flex items-center justify-center p-4">
        <PageMeta title={`Admin Access Restricted — ${siteConfig.brandName}`} />
        <div className="max-w-lg w-full bg-brand-stone border border-brand-gold/40 p-5 sm:p-10 space-y-5">
          <div className="w-12 h-12 bg-brand-burgundy text-brand-ivory border border-brand-gold/50 flex items-center justify-center">
            <Lock className="w-5 h-5 text-brand-gold" />
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-[0.18em] text-brand-burgundy">
              {siteConfig.brandName} · Protected Workspace
            </p>
            <h1 className="font-editorial text-2xl sm:text-3xl font-medium text-brand-charcoal mt-1">
              {!user ? 'Admin Sign In Required' : 'Admin Access Restricted'}
            </h1>
          </div>

          {!user ? (
            <>
              <p className="text-sm text-brand-charcoal/80 leading-relaxed">
                This dashboard is protected by Supabase Authentication and role-based access control (<code>admin_roles</code>). Please sign in with an authorized store administrator account.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  to="/login?redirect=/admin"
                  className="inline-flex items-center justify-center min-h-[42px] px-6 py-3 bg-brand-burgundy hover:bg-brand-burgundy-hover text-brand-ivory text-xs font-semibold uppercase tracking-[0.14em] transition-colors"
                >
                  Sign In as Admin
                </Link>
                <Link
                  to="/"
                  className="inline-flex items-center justify-center min-h-[42px] px-6 py-3 bg-brand-ivory border border-brand-burgundy/40 text-xs font-medium text-brand-burgundy hover:bg-brand-burgundy hover:text-brand-ivory transition-colors"
                >
                  Return to Storefront
                </Link>
              </div>
            </>
          ) : (
            <>
              <p className="text-sm text-brand-charcoal/80 leading-relaxed">
                You are currently signed in as{' '}
                <strong className="break-all sm:break-normal text-brand-charcoal">{user.email}</strong>, which does not currently hold an active entry in the <code>public.admin_roles</code> table.
              </p>
              <div className="p-4 bg-brand-ivory border border-brand-gold/35 text-xs text-brand-charcoal/85 space-y-2">
                <p className="font-semibold text-brand-charcoal">
                  To grant admin access to this account:
                </p>
                <p>
                  Run your database schema migration in the Supabase SQL Editor, then execute:
                </p>
                <pre className="p-3 bg-brand-stone/50 border border-brand-charcoal/15 overflow-x-auto whitespace-pre-wrap break-all sm:whitespace-pre sm:break-normal text-[11px] text-brand-charcoal">
                  {`insert into public.admin_roles (user_id, role)\nvalues ('${user.id}', 'owner')\non conflict (user_id) do nothing;`}
                </pre>
              </div>
              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => void signOut()}
                  className="inline-flex items-center justify-center min-h-[42px] px-5 py-3 bg-brand-burgundy hover:bg-brand-burgundy-hover text-brand-ivory text-xs font-semibold uppercase tracking-[0.14em] transition-colors"
                >
                  Sign Out
                </button>
                <Link
                  to="/"
                  className="inline-flex items-center justify-center min-h-[42px] px-5 py-3 bg-brand-ivory border border-brand-burgundy/40 text-xs font-medium text-brand-burgundy hover:bg-brand-burgundy hover:text-brand-ivory transition-colors"
                >
                  Return to Storefront
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  const managedProducts = tablesReady ? adminProducts : products;
  const activeCategories =
    categoriesTablesReady && categories.length > 0 ? categories : demoAdminCategories;

  const startAddProduct = () => {
    setEditingProduct(null);
    setFormName('');
    setFormSku(`HR-NEW-${Math.floor(100 + Math.random() * 899)}`);
    setFormCategory(activeCategories[0]?.slug ?? 'kurtis');
    setFormPrice('1999');
    setFormOriginalPrice('2499');
    setFormStockCount('20');
    setFormFabric('100% Breathable Cotton');
    setFormCare('Cold gentle hand wash separately.');
    setFormSizes('XS, S, M, L, XL');
    setFormDescription('');
    setFormColorName('Warm Ivory');
    setFormColorHex('#EAE3D2');
    setFormPrimaryImage('');
    setFormAdditionalImages('');
    setFormImageFocalPosition('object-center');
    setFormIsNew(true);
    setFormIsBestSeller(false);
    setFormIsTrending(false);
    setFormIsActive(true);
    setStatusMessage('');
    setErrorMessage('');
    setActiveTab('add-product');
  };

  const startEditProduct = (product: Product) => {
    const primary = product.primaryImage ?? product.imageUrls?.[0] ?? '';
    const extraUrls = (product.imageUrls ?? []).filter((u) => u && u !== primary);
    setEditingProduct(product);
    setFormName(product.name);
    setFormSku(product.sku);
    setFormCategory(product.category);
    setFormPrice(String(product.price));
    setFormOriginalPrice(String(product.originalPrice ?? ''));
    setFormStockCount(String(product.stockCount));
    setFormFabric(product.fabric);
    setFormCare(product.careInstructions);
    setFormSizes(product.sizes.join(', '));
    setFormDescription(product.description);
    setFormColorName(product.colors[0]?.name ?? 'Neutral');
    setFormColorHex(product.colors[0]?.hex ?? '#CBB9A1');
    setFormPrimaryImage(primary);
    setFormAdditionalImages(extraUrls.join(', '));
    setFormImageFocalPosition(product.imageFocalPosition || 'object-center');
    setFormIsNew(Boolean(product.isNewArrival));
    setFormIsBestSeller(Boolean(product.isBestSeller));
    setFormIsTrending(Boolean(product.isTrending));
    setFormIsActive(product.isActive !== false);
    setStatusMessage('');
    setErrorMessage('');
    setActiveTab('edit-product');
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMessage('');
    setUploadingImage(true);
    const { publicUrl, error } = await uploadProductImageToStorage(file);
    setUploadingImage(false);
    if (error || !publicUrl) {
      setErrorMessage(
        error ||
          'Unable to upload image. Ensure the public "product-images" Storage bucket exists in Supabase.'
      );
      return;
    }
    setFormPrimaryImage(publicUrl);
    setStatusMessage('Product image uploaded to Supabase Storage.');
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMessage('');
    setErrorMessage('');

    if (!formName.trim() || !formSku.trim()) {
      setErrorMessage('Product name and SKU are required.');
      return;
    }

    const parsedPrice = Number(formPrice);
    if (!Number.isFinite(parsedPrice) || parsedPrice < 1) {
      setErrorMessage('Please enter a valid selling price of at least ₹1.');
      return;
    }
    const priceNum = Math.round(parsedPrice);

    const parsedOrig = formOriginalPrice.trim() ? Number(formOriginalPrice) : undefined;
    if (parsedOrig !== undefined && (!Number.isFinite(parsedOrig) || parsedOrig < 0)) {
      setErrorMessage('Please enter a valid original price.');
      return;
    }
    const origNum = parsedOrig && parsedOrig > priceNum ? Math.round(parsedOrig) : undefined;

    let discountPercent: number | undefined;
    if (origNum && origNum > priceNum) {
      discountPercent = Math.round(((origNum - priceNum) / origNum) * 100);
      if (discountPercent > 95) {
        setErrorMessage(
          'Discount cannot exceed 95%. Please adjust Price or Original Price.'
        );
        return;
      }
      if (discountPercent <= 0) {
        discountPercent = undefined;
      }
    }

    const stockNum = Math.max(0, Math.round(Number(formStockCount) || 0));
    const stockStatus: StockStatus =
      stockNum === 0 ? 'Out of Stock' : stockNum <= 8 ? 'Low Stock' : 'In Stock';
    const parsedSizes = formSizes
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const cleanPrimary = formPrimaryImage.trim();
    const extraImageUrls = formAdditionalImages
      .split(/[\n,]/)
      .map((u) => u.trim())
      .filter(Boolean);
    const mergedImageUrls = Array.from(
      new Set([cleanPrimary, ...extraImageUrls].filter(Boolean))
    );
    const selectedCategoryMeta = activeCategories.find((c) => c.slug === formCategory);

    setSavingProduct(true);

    if (editingProduct) {
      const updated: Product = {
        ...editingProduct,
        name: formName.trim(),
        sku: formSku.trim(),
        category: formCategory,
        categoryId: selectedCategoryMeta?.id ?? editingProduct.categoryId,
        categoryLabel:
          selectedCategoryMeta?.name ?? CATEGORY_LABEL_MAP[formCategory],
        price: priceNum,
        originalPrice: origNum,
        discountPercent,
        stockCount: stockNum,
        stockStatus,
        fabric: formFabric.trim(),
        careInstructions: formCare.trim() || editingProduct.careInstructions,
        sizes: parsedSizes.length > 0 ? parsedSizes : editingProduct.sizes,
        description: formDescription.trim() || editingProduct.description,
        primaryImage: cleanPrimary || undefined,
        imageUrls: mergedImageUrls,
        imageFocalPosition: formImageFocalPosition || 'object-center',
        isNewArrival: formIsNew,
        isBestSeller: formIsBestSeller,
        isTrending: formIsTrending,
        isActive: formIsActive,
        colors: [
          { name: formColorName.trim() || 'Neutral', hex: formColorHex },
          ...editingProduct.colors.slice(1),
        ],
      };

      const { error } = await updateProduct(updated);
      setSavingProduct(false);
      if (error) {
        setErrorMessage(error);
        return;
      }
      setStatusMessage(
        tablesReady || supabaseConnected
          ? `Updated "${updated.name}" in Supabase.`
          : `Updated "${updated.name}".`
      );
      setActiveTab('products');
      return;
    }

    const slug = `${formName
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString().slice(-4)}`;

    const newProduct: Product = {
      id: `prod-${Date.now()}`,
      sku: formSku.trim(),
      slug,
      name: formName.trim(),
      category: formCategory,
      categoryId: selectedCategoryMeta?.id,
      categoryLabel:
        selectedCategoryMeta?.name ?? CATEGORY_LABEL_MAP[formCategory],
      price: priceNum,
      originalPrice: origNum,
      discountPercent,
      description:
        formDescription.trim() ||
        'Contemporary silhouette crafted in breathable natural fabric for everyday wear.',
      fabric: formFabric.trim(),
      careInstructions: formCare.trim() || 'Cold gentle hand wash separately.',
      sizes:
        parsedSizes.length > 0
          ? parsedSizes
          : formCategory === 'accessories'
            ? ['One Size']
            : ['XS', 'S', 'M', 'L', 'XL'],
      colors: [{ name: formColorName.trim() || 'Warm Ivory', hex: formColorHex }],
      stockStatus,
      stockCount: stockNum,
      rating: 4.8,
      reviewCount: 0,
      isNewArrival: formIsNew,
      isBestSeller: formIsBestSeller,
      isTrending: formIsTrending,
      isActive: formIsActive,
      popularityScore: 50,
      createdAt: new Date().toISOString().slice(0, 10),
      primaryImage: cleanPrimary || undefined,
      imageUrls: mergedImageUrls,
      imageFocalPosition: formImageFocalPosition || 'object-center',
      silhouette:
        formCategory === 'dresses'
          ? 'dress-midi'
          : formCategory === 'tops'
            ? 'top-oversized'
            : formCategory === 'bottoms'
              ? 'bottom-trousers'
              : formCategory === 'co-ord-sets'
                ? 'coord-printed'
                : formCategory === 'accessories'
                  ? 'accessory-scarf'
                  : 'kurti-straight',
      patternType: 'solid',
      accentHex: formColorHex,
    };

    const { error } = await addProduct(newProduct);
    setSavingProduct(false);
    if (error) {
      setErrorMessage(error);
      return;
    }
    setStatusMessage(
      tablesReady || supabaseConnected
        ? `Published "${newProduct.name}" to Supabase catalog.`
        : `Added "${newProduct.name}" to local preview catalog.`
    );
    setActiveTab('products');
  };

  const handleSaveOrderUpdate = async (orderId: string) => {
    setErrorMessage('');
    setStatusMessage('');
    if (ordersSource === 'supabase') {
      setSavingOrder(true);
      const { error } = await updateAdminOrderStatus(orderId, {
        orderStatus: orderStatusDraft,
        courierName: courierDraft,
        trackingNumber: trackingDraft,
      });
      setSavingOrder(false);
      if (error) {
        setErrorMessage(error);
        return;
      }
    }

    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: orderStatusDraft,
              courierName: courierDraft.trim(),
              trackingNumber: trackingDraft.trim(),
            }
          : o
      )
    );
    setEditingOrderId(null);
    setStatusMessage('Order fulfillment status updated.');
  };

  const totalInventoryUnits = managedProducts.reduce(
    (sum, p) => sum + p.stockCount,
    0
  );
  const lowStockItems = managedProducts.filter((p) => p.stockCount <= 8);

  const navItems: Array<{ id: AdminTab; label: string; icon: React.ReactNode }> = [
    {
      id: 'overview',
      label: 'Dashboard Overview',
      icon: <LayoutDashboard className="w-4 h-4" />,
    },
    { id: 'products', label: 'Products', icon: <Package className="w-4 h-4" /> },
    { id: 'add-product', label: 'Add Product', icon: <Plus className="w-4 h-4" /> },
    {
      id: 'categories',
      label: 'Categories',
      icon: <FolderTree className="w-4 h-4" />,
    },
    { id: 'inventory', label: 'Inventory', icon: <Boxes className="w-4 h-4" /> },
    { id: 'orders', label: 'Website Orders', icon: <ShoppingCart className="w-4 h-4" /> },
    { id: 'customers', label: 'Customers', icon: <Users className="w-4 h-4" /> },
    { id: 'settings', label: 'Store Settings', icon: <Settings className="w-4 h-4" /> },
  ];

  const catalogHeaderStatusText = loadingCatalog
    ? 'Checking Supabase catalog connection...'
    : catalogError
      ? `Supabase error: ${catalogError}`
      : tablesReady
        ? managedProducts.length > 0
          ? `Supabase connected · ${managedProducts.length} live catalog ${
              managedProducts.length === 1 ? 'product' : 'products'
            }`
          : 'Supabase connected · Products table is currently empty (0 products)'
        : 'Local catalog preview (Supabase not configured)';

  return (
    <div className="bg-brand-ivory min-h-screen">
      <PageMeta
        title={`Admin Dashboard — ${siteConfig.brandName}`}
        description={`Authorized store management dashboard for ${siteConfig.brandName}.`}
      />

      {/* Top Admin Session Bar */}
      <div className="bg-brand-burgundy text-brand-ivory border-b border-brand-gold/40 px-3 sm:px-6 lg:px-8 py-3">
        <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
          <div className="flex items-start sm:items-center gap-2 min-w-0">
            {tablesReady && !catalogError ? (
              <ShieldCheck className="w-4 h-4 text-brand-gold shrink-0 mt-0.5 sm:mt-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-brand-gold shrink-0 mt-0.5 sm:mt-0" />
            )}
            <span className="min-w-0 break-words leading-relaxed">
              <strong>Admin Authenticated:</strong>{' '}
              <span className="break-all sm:break-normal">
                {profile?.fullName || user.email}
              </span>{' '}
              · {catalogHeaderStatusText}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-4 shrink-0">
            <Link to="/" className="underline text-brand-ivory/90 hover:text-brand-gold transition-colors">
              View Storefront
            </Link>
            <button
              type="button"
              onClick={() => void signOut()}
              className="inline-flex items-center gap-1 text-brand-ivory/90 hover:text-brand-gold transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-5 lg:gap-8 items-start">
          {/* Mobile & Tablet Admin Section Navigation */}
          <div className="lg:hidden bg-brand-stone border border-brand-gold/35">
            <button
              type="button"
              onClick={() => setMobileAdminMenuOpen((prev) => !prev)}
              aria-expanded={mobileAdminMenuOpen}
              className="w-full flex items-center justify-between px-4 py-3 min-h-[48px] text-left"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Menu className="w-4 h-4 text-brand-burgundy shrink-0" />
                <div className="min-w-0">
                  <p className="text-[10px] uppercase tracking-[0.16em] text-brand-charcoal/70">
                    Admin Workspace
                  </p>
                  <p className="text-xs font-semibold text-brand-charcoal truncate">
                    {navItems.find(
                      (i) =>
                        i.id === activeTab ||
                        (i.id === 'products' && activeTab === 'edit-product')
                    )?.label ?? 'Dashboard Overview'}
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 text-[11px] uppercase tracking-[0.12em] font-semibold text-brand-burgundy shrink-0">
                <span>{mobileAdminMenuOpen ? 'Close' : 'Menu'}</span>
                {mobileAdminMenuOpen ? (
                  <X className="w-4 h-4" />
                ) : (
                  <ChevronDown className="w-4 h-4" />
                )}
              </span>
            </button>
            {mobileAdminMenuOpen && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 p-3 border-t border-brand-gold/30 bg-brand-ivory/60">
                {navItems.map((item) => {
                  const isActive =
                    activeTab === item.id ||
                    (item.id === 'products' && activeTab === 'edit-product');
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setStatusMessage('');
                        setErrorMessage('');
                        setMobileAdminMenuOpen(false);
                        if (item.id === 'add-product') {
                          startAddProduct();
                        } else {
                          setActiveTab(item.id);
                        }
                      }}
                      className={`w-full flex items-center gap-2.5 px-3 py-2.5 min-h-[42px] text-xs font-medium transition-colors text-left border ${
                        isActive
                          ? 'bg-brand-burgundy text-brand-ivory border-brand-burgundy'
                          : 'text-brand-charcoal bg-brand-ivory border-brand-charcoal/15 hover:border-brand-burgundy hover:text-brand-burgundy'
                      }`}
                    >
                      {item.icon}
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Desktop Sidebar */}
          <aside className="hidden lg:block bg-brand-stone border border-brand-gold/35 p-4 space-y-1">
            <div className="px-3 py-2 pb-3 mb-2 border-b border-brand-gold/30">
              <p className="text-[11px] uppercase tracking-[0.16em] text-brand-burgundy">
                {siteConfig.brandName}
              </p>
              <p className="text-sm font-semibold text-brand-charcoal">Admin Workspace</p>
            </div>
            {navItems.map((item) => {
              const isActive =
                activeTab === item.id ||
                (item.id === 'products' && activeTab === 'edit-product');
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setStatusMessage('');
                    setErrorMessage('');
                    if (item.id === 'add-product') {
                      startAddProduct();
                    } else {
                      setActiveTab(item.id);
                    }
                  }}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 text-xs font-medium transition-colors text-left ${
                    isActive
                      ? 'bg-brand-burgundy text-brand-ivory'
                      : 'text-brand-charcoal hover:bg-brand-ivory hover:text-brand-burgundy'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </aside>

          {/* Main Workspace */}
          <div className="bg-brand-ivory border border-brand-gold/35 p-4 sm:p-6 lg:p-8 space-y-6 min-w-0">
            {statusMessage && (
              <div className="p-3.5 bg-brand-stone border border-brand-gold/50 text-xs font-medium text-brand-charcoal flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#3C6E47] shrink-0" />
                <span>{statusMessage}</span>
              </div>
            )}
            {errorMessage && (
              <div className="p-3.5 bg-brand-burgundy/8 border border-brand-burgundy/40 text-xs font-medium text-brand-burgundy">
                {errorMessage}
              </div>
            )}

            {/* 1. OVERVIEW */}
            {activeTab === 'overview' && (
              <div className="space-y-6 sm:space-y-8">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-brand-gold/35 pb-5">
                  <div className="min-w-0">
                    <h1 className="font-editorial text-2xl sm:text-3xl font-medium text-brand-charcoal">
                      Dashboard Overview
                    </h1>
                    <p className="text-xs text-brand-charcoal/70 mt-1">
                      Online store metrics and fulfillment overview for {siteConfig.brandName}.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={startAddProduct}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[40px] bg-brand-burgundy hover:bg-brand-burgundy-hover text-brand-ivory text-xs font-semibold uppercase tracking-[0.12em] transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Product</span>
                  </button>
                </div>

                <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-5 tabular-nums">
                  <div className="p-3.5 sm:p-5 bg-brand-stone border border-brand-gold/35 min-w-0">
                    <p className="text-[11px] sm:text-xs text-brand-charcoal/70">Catalog SKUs</p>
                    <p className="text-2xl sm:text-3xl font-semibold text-brand-charcoal mt-1">
                      {managedProducts.length}
                    </p>
                    <p className="text-[11px] text-brand-charcoal/70 mt-1 break-words">
                      Source:{' '}
                      {catalogError
                        ? 'Supabase Error'
                        : tablesReady
                          ? managedProducts.length > 0
                            ? 'Supabase DB (Live)'
                            : 'Supabase DB (Empty)'
                          : 'Local Preview'}
                    </p>
                  </div>
                  <div className="p-3.5 sm:p-5 bg-brand-stone border border-brand-gold/35 min-w-0">
                    <p className="text-[11px] sm:text-xs text-brand-charcoal/70">Total Inventory Units</p>
                    <p className="text-2xl sm:text-3xl font-semibold text-brand-charcoal mt-1">
                      {totalInventoryUnits}
                    </p>
                    <p className="text-[11px] text-brand-burgundy font-medium mt-1">
                      {lowStockItems.length} low-stock SKUs
                    </p>
                  </div>
                  <div className="p-3.5 sm:p-5 bg-brand-stone border border-brand-gold/35 min-w-0">
                    <p className="text-[11px] sm:text-xs text-brand-charcoal/70">Website Orders</p>
                    <p className="text-2xl sm:text-3xl font-semibold text-brand-charcoal mt-1">
                      {orders.length}
                    </p>
                    <p className="text-[11px] text-brand-charcoal/70 mt-1">
                      {ordersSource === 'supabase' ? 'Live Razorpay orders' : 'Sample preview'}
                    </p>
                  </div>
                  <div className="p-3.5 sm:p-5 bg-brand-stone border border-brand-gold/35 min-w-0">
                    <p className="text-[11px] sm:text-xs text-brand-charcoal/70">Registered Customers</p>
                    <p className="text-2xl sm:text-3xl font-semibold text-brand-charcoal mt-1">
                      {customers.length}
                    </p>
                    <p className="text-[11px] text-brand-charcoal/70 mt-1">
                      {customersSource === 'supabase' ? 'Live profiles' : 'Sample preview'}
                    </p>
                  </div>
                </div>

                <div>
                  <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-brand-burgundy mb-3">
                    Recent Website Orders {ordersSource === 'demo' ? '(Sample Preview)' : ''}
                  </h2>
                  {/* Mobile Orders Card List */}
                  <div className="md:hidden space-y-3 tabular-nums">
                    {orders.slice(0, 8).map((ord) => (
                      <div
                        key={ord.id}
                        className="p-3.5 bg-brand-stone border border-brand-gold/35 space-y-1.5 text-xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-brand-charcoal">{ord.orderNumber}</span>
                          <span className="font-semibold text-brand-charcoal">
                            {formatINR(ord.totalAmount)}
                          </span>
                        </div>
                        <p className="text-brand-charcoal/80">
                          {ord.customerName} · {ord.city}
                        </p>
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-brand-charcoal/70 capitalize pt-1 border-t border-brand-charcoal/15">
                          <span>Payment: {ord.paymentStatus}</span>
                          <span className="font-medium text-brand-charcoal">
                            {ord.status.replace('_', ' ')}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                  {/* Tablet & Desktop Orders Table */}
                  <div className="hidden md:block overflow-x-auto border border-brand-gold/35">
                    <table className="w-full text-left text-xs tabular-nums">
                      <thead className="bg-brand-stone border-b border-brand-gold/35 text-brand-burgundy uppercase">
                        <tr>
                          <th className="py-3 px-4">Order #</th>
                          <th className="py-3 px-4">Customer</th>
                          <th className="py-3 px-4">City</th>
                          <th className="py-3 px-4">Total</th>
                          <th className="py-3 px-4">Payment</th>
                          <th className="py-3 px-4">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-brand-stone">
                        {orders.slice(0, 8).map((ord) => (
                          <tr key={ord.id}>
                            <td className="py-3 px-4 font-medium text-brand-charcoal">{ord.orderNumber}</td>
                            <td className="py-3 px-4 text-brand-charcoal">{ord.customerName}</td>
                            <td className="py-3 px-4 text-brand-charcoal/80">{ord.city}</td>
                            <td className="py-3 px-4 font-semibold text-brand-charcoal">
                              {formatINR(ord.totalAmount)}
                            </td>
                            <td className="py-3 px-4 capitalize text-brand-charcoal/80">{ord.paymentStatus}</td>
                            <td className="py-3 px-4 capitalize text-brand-charcoal">
                              {ord.status.replace('_', ' ')}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* 2. PRODUCTS LIST */}
            {activeTab === 'products' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-brand-gold/35 pb-5">
                  <div className="min-w-0">
                    <h1 className="font-editorial text-2xl sm:text-3xl font-medium text-brand-charcoal">
                      Products ({managedProducts.length})
                    </h1>
                    <p className="text-xs text-brand-charcoal/70 mt-1">
                      {catalogError
                        ? `Supabase connection or schema error: ${catalogError}`
                        : tablesReady
                          ? managedProducts.length > 0
                            ? `Supabase connected — showing ${managedProducts.length} database ${
                                managedProducts.length === 1 ? 'product' : 'products'
                              } (active and inactive).`
                            : 'Supabase connected — products table is currently empty. Add your first product to publish it to the live storefront.'
                          : 'Running on local preview catalog (Supabase is not configured).'}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                    {supabaseConnected && (
                      <button
                        type="button"
                        onClick={() => {
                          setStatusMessage('');
                          setErrorMessage('');
                          void refreshAdminCatalog();
                        }}
                        disabled={loadingCatalog}
                        className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 min-h-[40px] bg-brand-ivory border border-brand-burgundy/40 text-xs text-brand-charcoal hover:border-brand-burgundy hover:text-brand-burgundy transition-colors disabled:opacity-60"
                      >
                        <RefreshCw
                          className={`w-3.5 h-3.5 ${loadingCatalog ? 'animate-spin' : ''}`}
                        />
                        <span>{loadingCatalog ? 'Syncing...' : 'Refresh'}</span>
                      </button>
                    )}
                    {!supabaseConnected && !tablesReady && (
                      <button
                        type="button"
                        onClick={() => {
                          resetDemoCatalog();
                          setStatusMessage('Demo catalog restored to default items.');
                        }}
                        className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 min-h-[40px] bg-brand-ivory border border-brand-burgundy/40 text-xs text-brand-charcoal hover:border-brand-burgundy hover:text-brand-burgundy transition-colors"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Reset Local Data</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={startAddProduct}
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[40px] bg-brand-burgundy hover:bg-brand-burgundy-hover text-brand-ivory text-xs font-semibold uppercase tracking-[0.12em] transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Product</span>
                    </button>
                  </div>
                </div>

                {catalogError && (
                  <div className="p-4 bg-brand-burgundy/8 border border-brand-burgundy/40 text-xs text-brand-burgundy">
                    <strong>Database Sync Issue:</strong> {catalogError}
                  </div>
                )}

                {tablesReady && managedProducts.length === 0 && !catalogError ? (
                  <div className="p-6 sm:p-10 bg-brand-stone border border-brand-gold/40 text-center space-y-3">
                    <p className="font-editorial text-xl sm:text-2xl text-brand-charcoal">
                      Supabase Products Table Is Empty
                    </p>
                    <p className="text-xs text-brand-charcoal/80 max-w-md mx-auto">
                      Your Supabase database is connected and ready. Click below to add your first garment—it will save directly to Supabase and appear immediately on the live storefront.
                    </p>
                    <button
                      type="button"
                      onClick={startAddProduct}
                      className="inline-flex items-center justify-center gap-1.5 mt-2 px-5 py-2.5 min-h-[42px] bg-brand-burgundy hover:bg-brand-burgundy-hover text-brand-ivory text-xs font-semibold uppercase tracking-[0.12em] transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add First Product</span>
                    </button>
                  </div>
                ) : (
                  <>
                    {/* Mobile Products Cards */}
                    <div className="md:hidden space-y-3 tabular-nums">
                      {managedProducts.map((prod) => (
                        <div
                          key={prod.id}
                          className="p-3.5 bg-brand-stone border border-brand-gold/35 space-y-2.5 text-xs"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] text-brand-charcoal/70">{prod.sku}</span>
                            <span
                              className={
                                prod.isActive === false
                                  ? 'text-brand-burgundy font-semibold'
                                  : 'text-[#3C6E47] font-semibold'
                              }
                            >
                              {prod.isActive === false ? 'Inactive' : 'Active'}
                            </span>
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-brand-charcoal leading-snug">
                              {prod.name}
                            </p>
                            <p className="text-[11px] text-brand-charcoal/70 mt-0.5">
                              {prod.categoryLabel}
                            </p>
                          </div>
                          <div className="flex items-center justify-between gap-2 text-xs pt-1 border-t border-brand-charcoal/15">
                            <span className="font-semibold text-brand-charcoal">
                              {formatINR(prod.price)}
                            </span>
                            <span className="text-brand-charcoal/80">
                              {prod.stockCount} ({prod.stockStatus})
                            </span>
                          </div>
                          <div className="grid grid-cols-2 gap-2 pt-1">
                            <button
                              type="button"
                              onClick={() => startEditProduct(prod)}
                              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 min-h-[40px] bg-brand-ivory border border-brand-charcoal/20 hover:border-brand-burgundy hover:text-brand-burgundy text-xs font-medium text-brand-charcoal transition-colors"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                const { error } = await deleteProduct(prod.id);
                                if (error) {
                                  setErrorMessage(error);
                                } else {
                                  setStatusMessage(`Removed "${prod.name}".`);
                                }
                              }}
                              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 min-h-[40px] bg-brand-ivory border border-brand-burgundy/40 text-brand-burgundy hover:bg-brand-burgundy hover:text-brand-ivory text-xs font-medium transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Delete</span>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Tablet & Desktop Products Table */}
                    <div className="hidden md:block overflow-x-auto border border-brand-gold/35">
                      <table className="w-full text-left text-xs tabular-nums">
                        <thead className="bg-brand-stone border-b border-brand-gold/35 text-brand-burgundy uppercase">
                          <tr>
                            <th className="py-3 px-4">SKU</th>
                            <th className="py-3 px-4">Product Name</th>
                            <th className="py-3 px-4">Category</th>
                            <th className="py-3 px-4">Price</th>
                            <th className="py-3 px-4">Stock</th>
                            <th className="py-3 px-4">Visibility</th>
                            <th className="py-3 px-4 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-brand-stone">
                          {managedProducts.map((prod) => (
                            <tr key={prod.id}>
                              <td className="py-3 px-4 text-brand-charcoal/70">{prod.sku}</td>
                              <td className="py-3 px-4 font-medium text-brand-charcoal">
                                {prod.name}
                              </td>
                              <td className="py-3 px-4 text-brand-charcoal/85">{prod.categoryLabel}</td>
                              <td className="py-3 px-4 font-semibold text-brand-charcoal">
                                {formatINR(prod.price)}
                              </td>
                              <td className="py-3 px-4 text-brand-charcoal/85">
                                {prod.stockCount} ({prod.stockStatus})
                              </td>
                              <td className="py-3 px-4">
                                <span
                                  className={
                                    prod.isActive === false
                                      ? 'text-brand-burgundy font-medium'
                                      : 'text-[#3C6E47] font-medium'
                                  }
                                >
                                  {prod.isActive === false ? 'Inactive' : 'Active'}
                                </span>
                              </td>
                              <td className="py-3 px-4 text-right space-x-2 whitespace-nowrap">
                                <button
                                  type="button"
                                  onClick={() => startEditProduct(prod)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 bg-brand-ivory border border-brand-charcoal/20 hover:border-brand-burgundy hover:text-brand-burgundy text-brand-charcoal transition-colors"
                                >
                                  <Pencil className="w-3 h-3" />
                                  <span>Edit</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={async () => {
                                    const { error } = await deleteProduct(prod.id);
                                    if (error) {
                                      setErrorMessage(error);
                                    } else {
                                      setStatusMessage(`Removed "${prod.name}".`);
                                    }
                                  }}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 bg-brand-ivory border border-brand-burgundy/40 text-brand-burgundy hover:bg-brand-burgundy hover:text-brand-ivory transition-colors"
                                >
                                  <Trash2 className="w-3 h-3" />
                                  <span>Delete</span>
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </>
                )}
              </div>
            )}

            {/* 3 & 4. ADD / EDIT PRODUCT */}
            {(activeTab === 'add-product' || activeTab === 'edit-product') && (
              <div className="space-y-6 max-w-2xl">
                <div className="border-b border-brand-gold/35 pb-4">
                  <h1 className="font-editorial text-2xl sm:text-3xl font-medium text-brand-charcoal break-words">
                    {editingProduct ? `Edit Product: ${editingProduct.name}` : 'Add New Product'}
                  </h1>
                  <p className="text-xs text-brand-charcoal/70 mt-1">
                    Upload garment photography to Supabase Storage and manage sizes, pricing, and stock.
                  </p>
                </div>

                <form onSubmit={handleSaveProduct} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-brand-charcoal mb-1">
                        Product Name *
                      </label>
                      <input
                        type="text"
                        value={formName}
                        onChange={(e) => setFormName(e.target.value)}
                        placeholder="e.g., Handwoven Linen Kurti"
                        className="w-full px-3.5 py-2.5 min-h-[42px] bg-brand-stone/35 border border-brand-charcoal/20 focus:border-brand-burgundy focus:outline-none text-sm text-brand-charcoal"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-brand-charcoal mb-1">
                        SKU / Product ID *
                      </label>
                      <input
                        type="text"
                        value={formSku}
                        onChange={(e) => setFormSku(e.target.value)}
                        className="w-full px-3.5 py-2.5 min-h-[42px] bg-brand-stone/35 border border-brand-charcoal/20 focus:border-brand-burgundy focus:outline-none text-sm text-brand-charcoal tabular-nums"
                      />
                    </div>
                  </div>

                  {/* Product Image URL + Supabase Storage Upload */}
                  <div className="p-3.5 sm:p-4 bg-brand-stone border border-brand-gold/35 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label className="text-xs font-medium text-brand-charcoal">
                        Primary Product Image
                      </label>
                      <label className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] bg-brand-burgundy hover:bg-brand-burgundy-hover text-brand-ivory text-[11px] font-semibold uppercase tracking-[0.1em] cursor-pointer transition-colors">
                        <Upload className="w-3.5 h-3.5" />
                        <span>
                          {uploadingImage ? 'Uploading...' : 'Upload to Supabase Storage'}
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageUpload}
                          disabled={uploadingImage}
                          className="sr-only"
                        />
                      </label>
                    </div>
                    <input
                      type="text"
                      value={formPrimaryImage}
                      onChange={(e) => setFormPrimaryImage(e.target.value)}
                      placeholder="https://... or upload an image above"
                      className="w-full px-3.5 py-2 min-h-[40px] bg-brand-ivory border border-brand-charcoal/20 focus:border-brand-burgundy focus:outline-none text-xs text-brand-charcoal"
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] text-brand-charcoal/70 mb-1">
                          Additional Image URLs (optional, comma-separated)
                        </label>
                        <input
                          type="text"
                          value={formAdditionalImages}
                          onChange={(e) => setFormAdditionalImages(e.target.value)}
                          placeholder="https://..., https://..."
                          className="w-full px-3 py-2 min-h-[40px] bg-brand-ivory border border-brand-charcoal/20 focus:border-brand-burgundy focus:outline-none text-xs text-brand-charcoal"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-brand-charcoal/70 mb-1">
                          Image Crop / Focal Position
                        </label>
                        <select
                          value={formImageFocalPosition}
                          onChange={(e) => setFormImageFocalPosition(e.target.value)}
                          className="w-full px-3 py-2 min-h-[40px] bg-brand-ivory border border-brand-charcoal/20 focus:border-brand-burgundy focus:outline-none text-xs text-brand-charcoal"
                        >
                          <option value="object-center">Center (Default)</option>
                          <option value="object-top">Top (Portrait / Neckline)</option>
                          <option value="object-bottom">Bottom (Hem / Footwear)</option>
                        </select>
                      </div>
                    </div>
                    {formPrimaryImage && (
                      <div className="w-24 aspect-[3/4] bg-brand-ivory border border-brand-gold/40 overflow-hidden">
                        <img
                          src={formPrimaryImage}
                          alt="Product preview"
                          className={`w-full h-full object-cover ${formImageFocalPosition}`}
                        />
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-brand-charcoal mb-1">
                        Category
                      </label>
                      <select
                        value={formCategory}
                        onChange={(e) => setFormCategory(e.target.value as CategorySlug)}
                        className="w-full px-3 py-2.5 min-h-[42px] bg-brand-stone/35 border border-brand-charcoal/20 focus:border-brand-burgundy focus:outline-none text-sm text-brand-charcoal"
                      >
                        {activeCategories.map((cat) => (
                          <option key={cat.slug} value={cat.slug}>
                            {cat.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-brand-charcoal mb-1">
                        Price (INR)
                      </label>
                      <input
                        type="number"
                        value={formPrice}
                        onChange={(e) => setFormPrice(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-brand-stone/35 border border-brand-charcoal/20 focus:border-brand-burgundy focus:outline-none text-sm text-brand-charcoal tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-brand-charcoal mb-1">
                        Original Price (INR)
                      </label>
                      <input
                        type="number"
                        value={formOriginalPrice}
                        onChange={(e) => setFormOriginalPrice(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-brand-stone/35 border border-brand-charcoal/20 focus:border-brand-burgundy focus:outline-none text-sm text-brand-charcoal tabular-nums"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-brand-charcoal mb-1">
                        Stock Count
                      </label>
                      <input
                        type="number"
                        value={formStockCount}
                        onChange={(e) => setFormStockCount(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-brand-stone/35 border border-brand-charcoal/20 focus:border-brand-burgundy focus:outline-none text-sm text-brand-charcoal tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-brand-charcoal mb-1">
                        Primary Shade Name
                      </label>
                      <input
                        type="text"
                        value={formColorName}
                        onChange={(e) => setFormColorName(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-brand-stone/35 border border-brand-charcoal/20 focus:border-brand-burgundy focus:outline-none text-sm text-brand-charcoal"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-brand-charcoal mb-1">
                        Shade Hex
                      </label>
                      <input
                        type="color"
                        value={formColorHex}
                        onChange={(e) => setFormColorHex(e.target.value)}
                        className="w-full h-[42px] px-1 py-1 border border-brand-charcoal/20 bg-brand-ivory"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-brand-charcoal mb-1">
                        Available Sizes (comma-separated)
                      </label>
                      <input
                        type="text"
                        value={formSizes}
                        onChange={(e) => setFormSizes(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-brand-stone/35 border border-brand-charcoal/20 focus:border-brand-burgundy focus:outline-none text-sm text-brand-charcoal"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-brand-charcoal mb-1">
                        Fabric Composition
                      </label>
                      <input
                        type="text"
                        value={formFabric}
                        onChange={(e) => setFormFabric(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-brand-stone/35 border border-brand-charcoal/20 focus:border-brand-burgundy focus:outline-none text-sm text-brand-charcoal"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-brand-charcoal mb-1">
                      Care Instructions
                    </label>
                    <input
                      type="text"
                      value={formCare}
                      onChange={(e) => setFormCare(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-brand-stone/35 border border-brand-charcoal/20 focus:border-brand-burgundy focus:outline-none text-sm text-brand-charcoal"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-brand-charcoal mb-1">
                      Description
                    </label>
                    <textarea
                      rows={3}
                      value={formDescription}
                      onChange={(e) => setFormDescription(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-brand-stone/35 border border-brand-charcoal/20 focus:border-brand-burgundy focus:outline-none text-sm text-brand-charcoal"
                    />
                  </div>

                  <div className="flex flex-wrap gap-5 pt-1 text-xs text-brand-charcoal">
                    <label className="inline-flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={formIsActive}
                        onChange={(e) => setFormIsActive(e.target.checked)}
                        className="accent-brand-burgundy"
                      />
                      <span>Active (Visible on Storefront)</span>
                    </label>
                    <label className="inline-flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={formIsNew}
                        onChange={(e) => setFormIsNew(e.target.checked)}
                        className="accent-brand-burgundy"
                      />
                      <span>Mark as New Arrival</span>
                    </label>
                    <label className="inline-flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={formIsBestSeller}
                        onChange={(e) => setFormIsBestSeller(e.target.checked)}
                        className="accent-brand-burgundy"
                      />
                      <span>Mark as Best Seller</span>
                    </label>
                    <label className="inline-flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={formIsTrending}
                        onChange={(e) => setFormIsTrending(e.target.checked)}
                        className="accent-brand-burgundy"
                      />
                      <span>Mark as Trending</span>
                    </label>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3 pt-2">
                    <button
                      type="submit"
                      disabled={savingProduct}
                      className="w-full sm:w-auto px-6 py-3 min-h-[44px] bg-brand-burgundy hover:bg-brand-burgundy-hover text-brand-ivory text-xs font-semibold uppercase tracking-[0.14em] transition-colors disabled:opacity-60"
                    >
                      {savingProduct
                        ? 'Saving...'
                        : editingProduct
                          ? 'Save Product Changes'
                          : 'Publish Product'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('products')}
                      className="w-full sm:w-auto px-6 py-3 min-h-[44px] bg-brand-ivory border border-brand-burgundy/40 text-xs font-medium text-brand-burgundy hover:bg-brand-stone/50 transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* 5. CATEGORIES */}
            {activeTab === 'categories' && (
              <div className="space-y-6">
                <div className="border-b border-brand-gold/35 pb-4 flex flex-wrap items-center justify-between gap-4">
                  <div className="min-w-0">
                    <h1 className="font-editorial text-2xl sm:text-3xl font-medium text-brand-charcoal">
                      Categories ({activeCategories.length})
                    </h1>
                    <p className="text-xs text-brand-charcoal/70 mt-1">
                      {categoriesError
                        ? `Supabase error: ${categoriesError}`
                        : categoriesTablesReady
                          ? `Synced with Supabase categories table (${categories.length} ${
                              categories.length === 1 ? 'category' : 'categories'
                            }).`
                          : 'Preview categories (Supabase not connected).'}
                    </p>
                  </div>
                  {supabaseConnected && (
                    <button
                      type="button"
                      onClick={() => void refreshAdminCatalog()}
                      disabled={loadingCatalog}
                      className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 min-h-[40px] bg-brand-ivory border border-brand-burgundy/40 text-xs text-brand-charcoal hover:border-brand-burgundy hover:text-brand-burgundy transition-colors"
                    >
                      <RefreshCw
                        className={`w-3.5 h-3.5 ${loadingCatalog ? 'animate-spin' : ''}`}
                      />
                      <span>Refresh</span>
                    </button>
                  )}
                </div>

                {categoriesError && (
                  <div className="p-4 bg-brand-burgundy/8 border border-brand-burgundy/40 text-xs text-brand-burgundy">
                    <strong>Category Fetch Issue:</strong> {categoriesError}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {activeCategories.map((cat) => {
                    const count = managedProducts.filter(
                      (p) => p.category === cat.slug
                    ).length;
                    return (
                      <div key={cat.id} className="p-4 sm:p-5 border border-brand-gold/35 bg-brand-stone">
                        <div className="flex flex-wrap justify-between items-center gap-2">
                          <h2 className="text-base font-semibold text-brand-charcoal">{cat.name}</h2>
                          <span className="text-xs text-brand-burgundy font-medium tabular-nums">
                            {count} {count === 1 ? 'product' : 'products'}
                          </span>
                        </div>
                        <p className="text-xs text-brand-charcoal/80 mt-1">{cat.description}</p>
                        <p className="text-[11px] text-brand-charcoal/60 mt-2 break-all">
                          Slug: /category/{cat.slug}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 6. INVENTORY */}
            {activeTab === 'inventory' && (
              <div className="space-y-6">
                <div className="border-b border-brand-gold/35 pb-4">
                  <h1 className="font-editorial text-2xl sm:text-3xl font-medium text-brand-charcoal">
                    Inventory Control
                  </h1>
                  <p className="text-xs text-brand-charcoal/70 mt-1">
                    Adjust garment stock counts across the catalog.
                  </p>
                </div>

                {/* Mobile Inventory Cards */}
                <div className="md:hidden space-y-3 tabular-nums">
                  {managedProducts.map((p) => (
                    <div
                      key={p.id}
                      className="p-3.5 bg-brand-stone border border-brand-gold/35 space-y-2.5 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] text-brand-charcoal/70">{p.sku}</span>
                        <span className="font-medium text-brand-burgundy">{p.stockStatus}</span>
                      </div>
                      <p className="text-sm font-semibold text-brand-charcoal">{p.name}</p>
                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-brand-charcoal/15">
                        <span className="text-brand-charcoal/80">
                          Units: <strong className="text-brand-charcoal">{p.stockCount}</strong>
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={async () => {
                              setErrorMessage('');
                              const next = Math.max(0, p.stockCount - 1);
                              const { error } = await updateProduct({
                                ...p,
                                stockCount: next,
                                stockStatus:
                                  next === 0
                                    ? 'Out of Stock'
                                    : next <= 8
                                      ? 'Low Stock'
                                      : 'In Stock',
                              });
                              if (error) setErrorMessage(error);
                            }}
                            className="min-w-[48px] min-h-[40px] px-3 py-1.5 bg-brand-ivory border border-brand-charcoal/20 hover:border-brand-burgundy font-medium text-brand-charcoal transition-colors"
                          >
                            -1
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              setErrorMessage('');
                              const next = p.stockCount + 5;
                              const { error } = await updateProduct({
                                ...p,
                                stockCount: next,
                                stockStatus: next <= 8 ? 'Low Stock' : 'In Stock',
                              });
                              if (error) setErrorMessage(error);
                            }}
                            className="min-w-[48px] min-h-[40px] px-3 py-1.5 bg-brand-ivory border border-brand-charcoal/20 hover:border-brand-burgundy font-medium text-brand-charcoal transition-colors"
                          >
                            +5
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Tablet & Desktop Inventory Table */}
                <div className="hidden md:block overflow-x-auto border border-brand-gold/35">
                  <table className="w-full text-left text-xs tabular-nums">
                    <thead className="bg-brand-stone border-b border-brand-gold/35 text-brand-burgundy uppercase">
                      <tr>
                        <th className="py-3 px-4">SKU</th>
                        <th className="py-3 px-4">Product</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4">Units</th>
                        <th className="py-3 px-4 text-right">Quick Adjust</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-brand-stone">
                      {managedProducts.map((p) => (
                        <tr key={p.id}>
                          <td className="py-3 px-4 text-brand-charcoal/70">{p.sku}</td>
                          <td className="py-3 px-4 font-medium text-brand-charcoal">{p.name}</td>
                          <td className="py-3 px-4 text-brand-charcoal/85">{p.stockStatus}</td>
                          <td className="py-3 px-4 font-semibold text-brand-charcoal">{p.stockCount}</td>
                          <td className="py-3 px-4 text-right space-x-2">
                            <button
                              type="button"
                              onClick={async () => {
                                setErrorMessage('');
                                const next = Math.max(0, p.stockCount - 1);
                                const { error } = await updateProduct({
                                  ...p,
                                  stockCount: next,
                                  stockStatus:
                                    next === 0
                                      ? 'Out of Stock'
                                      : next <= 8
                                        ? 'Low Stock'
                                        : 'In Stock',
                                });
                                if (error) setErrorMessage(error);
                              }}
                              className="px-2.5 py-1 bg-brand-ivory border border-brand-charcoal/20 hover:border-brand-burgundy text-brand-charcoal transition-colors"
                            >
                              -1
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                setErrorMessage('');
                                const next = p.stockCount + 5;
                                const { error } = await updateProduct({
                                  ...p,
                                  stockCount: next,
                                  stockStatus: next <= 8 ? 'Low Stock' : 'In Stock',
                                });
                                if (error) setErrorMessage(error);
                              }}
                              className="px-2.5 py-1 bg-brand-ivory border border-brand-charcoal/20 hover:border-brand-burgundy text-brand-charcoal transition-colors"
                            >
                              +5
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* 7. WEBSITE ORDERS & FULFILLMENT */}
            {activeTab === 'orders' && (
              <div className="space-y-6">
                <div className="border-b border-brand-gold/35 pb-4">
                  <h1 className="font-editorial text-2xl sm:text-3xl font-medium text-brand-charcoal">
                    Website Orders {ordersSource === 'demo' ? '(Sample Preview)' : ''}
                  </h1>
                  <p className="text-xs text-brand-charcoal/70 mt-1">
                    {ordersSource === 'supabase'
                      ? 'Verified online orders with Razorpay payment references and shipment tracking.'
                      : 'Sample preview until your Supabase orders table is created.'}
                  </p>
                </div>

                {/* Mobile Orders Fulfillment Cards */}
                <div className="md:hidden space-y-3 tabular-nums">
                  {orders.map((ord) => (
                    <div
                      key={ord.id}
                      className="p-3.5 bg-brand-stone border border-brand-gold/35 space-y-2.5 text-xs"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-semibold text-brand-charcoal">{ord.orderNumber}</p>
                          <p className="text-[11px] text-brand-charcoal/70">{ord.createdAt}</p>
                        </div>
                        <p className="font-semibold text-brand-charcoal">
                          {formatINR(ord.totalAmount)} ({ord.itemsCount})
                        </p>
                      </div>

                      <div className="text-brand-charcoal/80">
                        <p className="font-medium text-brand-charcoal">{ord.customerName}</p>
                        <p className="text-[11px]">
                          {ord.city} · {ord.mobile}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-brand-charcoal/70">
                        <span className="capitalize">Payment: {ord.paymentStatus}</span>
                        {ord.razorpayPaymentId && (
                          <span className="break-all">ID: {ord.razorpayPaymentId}</span>
                        )}
                      </div>

                      <div className="pt-2 border-t border-brand-charcoal/15 space-y-2.5">
                        {editingOrderId === ord.id ? (
                          <div className="space-y-2">
                            <select
                              value={orderStatusDraft}
                              onChange={(e) =>
                                setOrderStatusDraft(e.target.value as OrderStatus)
                              }
                              className="w-full px-3 py-2 min-h-[40px] border border-brand-charcoal/20 bg-brand-ivory text-xs text-brand-charcoal focus:border-brand-burgundy focus:outline-none"
                            >
                              {ORDER_STATUS_OPTIONS.map((st) => (
                                <option key={st} value={st}>
                                  {st.replace('_', ' ')}
                                </option>
                              ))}
                            </select>
                            <input
                              type="text"
                              value={courierDraft}
                              onChange={(e) => setCourierDraft(e.target.value)}
                              placeholder="Courier name"
                              className="w-full px-3 py-2 min-h-[40px] bg-brand-ivory border border-brand-charcoal/20 text-xs text-brand-charcoal focus:border-brand-burgundy focus:outline-none"
                            />
                            <input
                              type="text"
                              value={trackingDraft}
                              onChange={(e) => setTrackingDraft(e.target.value)}
                              placeholder="Tracking number"
                              className="w-full px-3 py-2 min-h-[40px] bg-brand-ivory border border-brand-charcoal/20 text-xs text-brand-charcoal focus:border-brand-burgundy focus:outline-none"
                            />
                            <div className="grid grid-cols-2 gap-2">
                              <button
                                type="button"
                                disabled={savingOrder}
                                onClick={() => void handleSaveOrderUpdate(ord.id)}
                                className="min-h-[40px] px-3 py-2 bg-brand-burgundy hover:bg-brand-burgundy-hover text-brand-ivory text-xs font-medium transition-colors"
                              >
                                {savingOrder ? 'Saving...' : 'Save'}
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingOrderId(null)}
                                className="min-h-[40px] px-3 py-2 bg-brand-ivory border border-brand-charcoal/20 text-brand-charcoal hover:border-brand-burgundy text-xs font-medium transition-colors"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <p className="font-medium capitalize text-brand-charcoal">
                                {ord.status.replace('_', ' ')}
                              </p>
                              {ord.trackingNumber && (
                                <p className="text-[11px] text-brand-charcoal/70 break-all">
                                  {ord.courierName || 'Courier'}: {ord.trackingNumber}
                                </p>
                              )}
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingOrderId(ord.id);
                                setOrderStatusDraft(ord.status);
                                setCourierDraft(ord.courierName || '');
                                setTrackingDraft(ord.trackingNumber || '');
                              }}
                              className="min-h-[40px] px-3 py-2 bg-brand-ivory border border-brand-charcoal/20 hover:border-brand-burgundy hover:text-brand-burgundy text-xs font-medium text-brand-charcoal transition-colors"
                            >
                              Update Tracking
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Tablet & Desktop Orders Table */}
                <div className="hidden md:block overflow-x-auto border border-brand-gold/35">
                  <table className="w-full text-left text-xs tabular-nums">
                    <thead className="bg-brand-stone border-b border-brand-gold/35 text-brand-burgundy uppercase">
                      <tr>
                        <th className="py-3 px-4">Order #</th>
                        <th className="py-3 px-4">Customer</th>
                        <th className="py-3 px-4">Amount</th>
                        <th className="py-3 px-4">Payment</th>
                        <th className="py-3 px-4">Razorpay ID</th>
                        <th className="py-3 px-4">Status &amp; Tracking</th>
                        <th className="py-3 px-4 text-right">Fulfillment</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-brand-stone">
                      {orders.map((ord) => (
                        <tr key={ord.id}>
                          <td className="py-3 px-4 font-medium text-brand-charcoal">
                            <p>{ord.orderNumber}</p>
                            <p className="text-[11px] text-brand-charcoal/70">{ord.createdAt}</p>
                          </td>
                          <td className="py-3 px-4">
                            <p className="font-medium text-brand-charcoal">{ord.customerName}</p>
                            <p className="text-[11px] text-brand-charcoal/70">
                              {ord.city} · {ord.mobile}
                            </p>
                          </td>
                          <td className="py-3 px-4 font-semibold text-brand-charcoal">
                            {formatINR(ord.totalAmount)} ({ord.itemsCount})
                          </td>
                          <td className="py-3 px-4 capitalize text-brand-charcoal/85">{ord.paymentStatus}</td>
                          <td className="py-3 px-4 text-brand-charcoal/70">
                            {ord.razorpayPaymentId || '—'}
                          </td>
                          <td className="py-3 px-4">
                            {editingOrderId === ord.id ? (
                              <div className="space-y-1.5 min-w-[180px]">
                                <select
                                  value={orderStatusDraft}
                                  onChange={(e) =>
                                    setOrderStatusDraft(e.target.value as OrderStatus)
                                  }
                                  className="w-full px-2 py-1 border border-brand-charcoal/20 bg-brand-ivory text-xs text-brand-charcoal focus:border-brand-burgundy focus:outline-none"
                                >
                                  {ORDER_STATUS_OPTIONS.map((st) => (
                                    <option key={st} value={st}>
                                      {st.replace('_', ' ')}
                                    </option>
                                  ))}
                                </select>
                                <input
                                  type="text"
                                  value={courierDraft}
                                  onChange={(e) => setCourierDraft(e.target.value)}
                                  placeholder="Courier name"
                                  className="w-full px-2 py-1 bg-brand-ivory border border-brand-charcoal/20 text-xs text-brand-charcoal focus:border-brand-burgundy focus:outline-none"
                                />
                                <input
                                  type="text"
                                  value={trackingDraft}
                                  onChange={(e) => setTrackingDraft(e.target.value)}
                                  placeholder="Tracking number"
                                  className="w-full px-2 py-1 bg-brand-ivory border border-brand-charcoal/20 text-xs text-brand-charcoal focus:border-brand-burgundy focus:outline-none"
                                />
                              </div>
                            ) : (
                              <div>
                                <p className="font-medium capitalize text-brand-charcoal">
                                  {ord.status.replace('_', ' ')}
                                </p>
                                {ord.trackingNumber && (
                                  <p className="text-[11px] text-brand-charcoal/70">
                                    {ord.courierName || 'Courier'}: {ord.trackingNumber}
                                  </p>
                                )}
                              </div>
                            )}
                          </td>
                          <td className="py-3 px-4 text-right whitespace-nowrap">
                            {editingOrderId === ord.id ? (
                              <div className="space-x-2">
                                <button
                                  type="button"
                                  disabled={savingOrder}
                                  onClick={() => void handleSaveOrderUpdate(ord.id)}
                                  className="px-2.5 py-1 bg-brand-burgundy hover:bg-brand-burgundy-hover text-brand-ivory text-xs transition-colors"
                                >
                                  {savingOrder ? 'Saving...' : 'Save'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingOrderId(null)}
                                  className="px-2.5 py-1 bg-brand-ivory border border-brand-charcoal/20 text-brand-charcoal hover:border-brand-burgundy text-xs transition-colors"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingOrderId(ord.id);
                                  setOrderStatusDraft(ord.status);
                                  setCourierDraft(ord.courierName || '');
                                  setTrackingDraft(ord.trackingNumber || '');
                                }}
                                className="px-2.5 py-1 bg-brand-ivory border border-brand-charcoal/20 hover:border-brand-burgundy hover:text-brand-burgundy text-brand-charcoal text-xs transition-colors"
                              >
                                Update Tracking
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* 8. CUSTOMERS */}
            {activeTab === 'customers' && (
              <div className="space-y-6">
                <div className="border-b border-brand-gold/35 pb-4">
                  <h1 className="font-editorial text-2xl sm:text-3xl font-medium text-brand-charcoal">
                    Customers {customersSource === 'demo' ? '(Sample Preview)' : ''}
                  </h1>
                </div>

                {/* Mobile Customers Card List */}
                <div className="md:hidden space-y-3 tabular-nums">
                  {customers.map((cust) => (
                    <div
                      key={cust.id}
                      className="p-3.5 bg-brand-stone border border-brand-gold/35 space-y-1.5 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-brand-charcoal">{cust.name}</span>
                        <span className="font-semibold text-brand-charcoal">
                          {formatINR(cust.totalSpent)}
                        </span>
                      </div>
                      <p className="text-brand-charcoal/70 break-all">{cust.email || '—'}</p>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-brand-charcoal/80 pt-1 border-t border-brand-charcoal/15">
                        <span>
                          {cust.city} · {cust.ordersCount} orders
                        </span>
                        <span className="text-brand-charcoal/70">Last: {cust.lastOrderDate}</span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Tablet & Desktop Customers Table */}
                <div className="hidden md:block overflow-x-auto border border-brand-gold/35">
                  <table className="w-full text-left text-xs tabular-nums">
                    <thead className="bg-brand-stone border-b border-brand-gold/35 text-brand-burgundy uppercase">
                      <tr>
                        <th className="py-3 px-4">Name</th>
                        <th className="py-3 px-4">Email</th>
                        <th className="py-3 px-4">City</th>
                        <th className="py-3 px-4">Orders</th>
                        <th className="py-3 px-4">Total Spent</th>
                        <th className="py-3 px-4">Last Activity</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-brand-stone">
                      {customers.map((cust) => (
                        <tr key={cust.id}>
                          <td className="py-3 px-4 font-medium text-brand-charcoal">{cust.name}</td>
                          <td className="py-3 px-4 text-brand-charcoal/70">{cust.email || '—'}</td>
                          <td className="py-3 px-4 text-brand-charcoal/85">{cust.city}</td>
                          <td className="py-3 px-4 text-brand-charcoal/85">{cust.ordersCount}</td>
                          <td className="py-3 px-4 font-semibold text-brand-charcoal">
                            {formatINR(cust.totalSpent)}
                          </td>
                          <td className="py-3 px-4 text-brand-charcoal/70">{cust.lastOrderDate}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* 9. STORE SETTINGS */}
            {activeTab === 'settings' && (
              <div className="space-y-6 max-w-2xl">
                <div className="border-b border-brand-gold/35 pb-4">
                  <h1 className="font-editorial text-2xl sm:text-3xl font-medium text-brand-charcoal">
                    Store Settings &amp; Integrations
                  </h1>
                  <p className="text-xs text-brand-charcoal/70 mt-1">
                    Brand configuration in <code>src/config/siteConfig.ts</code> and server payment gateway status.
                  </p>
                </div>

                <dl className="divide-y divide-brand-gold/30 border border-brand-gold/35 bg-brand-stone/40 text-sm">
                  <div className="p-4 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-1 sm:gap-4">
                    <dt className="text-brand-charcoal/70">Brand Name</dt>
                    <dd className="font-semibold text-brand-charcoal">{siteConfig.brandName}</dd>
                  </div>
                  <div className="p-4 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-1 sm:gap-4">
                    <dt className="text-brand-charcoal/70">Tagline</dt>
                    <dd className="font-medium text-brand-charcoal">{siteConfig.tagline}</dd>
                  </div>
                  <div className="p-4 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-1 sm:gap-4">
                    <dt className="text-brand-charcoal/70">
                      WhatsApp Customer Support Number
                      <span className="block text-[11px] text-brand-charcoal/60">
                        Support &amp; product enquiries only (orders are placed on website)
                      </span>
                    </dt>
                    <dd className="font-semibold text-brand-charcoal tabular-nums">
                      {siteConfig.whatsapp.displayNumber}
                    </dd>
                  </div>
                  <div className="p-4 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-1 sm:gap-4">
                    <dt className="text-brand-charcoal/70">Support Email</dt>
                    <dd className="font-medium text-brand-charcoal break-all sm:break-normal">
                      {siteConfig.contact.supportEmail}
                    </dd>
                  </div>
                  <div className="p-4 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-1 sm:gap-4">
                    <dt className="text-brand-charcoal/70">Razorpay Server Keys</dt>
                    <dd className="font-semibold text-brand-charcoal">
                      {gatewayStatus?.razorpayConfigured ? 'Configured' : 'Pending Secrets'}
                    </dd>
                  </div>
                  <div className="p-4 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-1 sm:gap-4">
                    <dt className="text-brand-charcoal/70">Supabase Service Role Key</dt>
                    <dd className="font-semibold text-brand-charcoal">
                      {gatewayStatus?.serverSupabaseConfigured ? 'Configured' : 'Pending Secrets'}
                    </dd>
                  </div>
                  <div className="p-4 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-1 sm:gap-4">
                    <dt className="text-brand-charcoal/70">Free Shipping Threshold</dt>
                    <dd className="font-semibold text-brand-charcoal tabular-nums">
                      {formatINR(siteConfig.shipping.freeShippingThreshold)}
                    </dd>
                  </div>
                  <div className="p-4 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-1 sm:gap-4">
                    <dt className="text-brand-charcoal/70">Standard Shipping Fee</dt>
                    <dd className="font-semibold text-brand-charcoal tabular-nums">
                      {formatINR(siteConfig.shipping.standardShippingFee)}
                    </dd>
                  </div>
                </dl>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
