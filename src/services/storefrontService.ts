import { ensureSupabaseClient } from '@/src/lib/supabaseClient';
import {
  AdminCategoryRecord,
  AdminCustomerRecord,
  AdminOrderRecord,
  CategorySlug,
  OrderRecord,
  OrderStatus,
  Product,
  ProductColorOption,
  ProductReviewRecord,
  SavedAddress,
  StockStatus,
} from '@/src/types/store';

const EXTENDED_SPECS_CACHE_KEY = 'houseofrutu_extended_product_specs_v1';

interface ExtendedProductSpecs {
  fitDetails?: string;
  designDetails?: string;
  fabricStory?: string;
  sizeMeasurements?: string;
  sizeInventory?: Record<string, number>;
}

function readExtendedSpecsCache(): Record<string, ExtendedProductSpecs> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(EXTENDED_SPECS_CACHE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, ExtendedProductSpecs>) : {};
  } catch {
    return {};
  }
}

function writeExtendedSpecsCache(key: string, specs: ExtendedProductSpecs): void {
  if (typeof window === 'undefined' || !key) return;
  try {
    const all = readExtendedSpecsCache();
    all[key] = specs;
    window.localStorage.setItem(EXTENDED_SPECS_CACHE_KEY, JSON.stringify(all));
  } catch {
    // Ignore storage errors
  }
}

function parseSizeInventory(raw: unknown): Record<string, number> | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  const result: Record<string, number> = {};
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    const num = Number(v);
    if (k.trim() && Number.isFinite(num) && num >= 0) {
      result[k.trim()] = Math.round(num);
    }
  }
  return Object.keys(result).length > 0 ? result : undefined;
}

export function isMissingRelationError(
  err: { code?: string; message?: string } | null
): boolean {
  if (!err) return false;
  return (
    err.code === '42P01' ||
    err.code === 'PGRST205' ||
    Boolean(err.message?.toLowerCase().includes('does not exist'))
  );
}

const CATEGORY_LABEL_MAP: Record<CategorySlug, string> = {
  kurtis: 'Kurtis',
  dresses: 'Dresses',
  tops: 'Tops',
  bottoms: 'Bottoms',
  'co-ord-sets': 'Co-ord Sets',
  accessories: 'Accessories',
};

function clampDiscountPercent(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(95, Math.max(0, Math.round(value)));
}

function computeDiscountPercent(
  price: number,
  originalPrice?: number,
  explicitDiscount?: number
): number {
  if (originalPrice && originalPrice > price && originalPrice > 0) {
    return clampDiscountPercent(((originalPrice - price) / originalPrice) * 100);
  }
  if (typeof explicitDiscount === 'number' && Number.isFinite(explicitDiscount)) {
    return clampDiscountPercent(explicitDiscount);
  }
  return 0;
}

function normalizeImageUrls(
  primaryImage?: string | null,
  rawImageUrls?: unknown
): { primaryImage?: string; imageUrls: string[] } {
  const fromArray = Array.isArray(rawImageUrls)
    ? rawImageUrls.map((u) => String(u ?? '').trim()).filter(Boolean)
    : [];
  const cleanPrimary = primaryImage ? String(primaryImage).trim() : '';

  const merged: string[] = [];
  if (cleanPrimary) merged.push(cleanPrimary);
  for (const url of fromArray) {
    if (!merged.includes(url)) merged.push(url);
  }

  return {
    primaryImage: merged[0] || undefined,
    imageUrls: merged,
  };
}

function mapProductRow(row: Record<string, unknown>): Product {
  const catRel = row.categories as { slug?: string; name?: string } | null;
  const rawSlug = String(catRel?.slug || row.category_slug || 'kurtis') as CategorySlug;
  const category: CategorySlug = CATEGORY_LABEL_MAP[rawSlug] ? rawSlug : 'kurtis';
  const stockCount = Math.max(0, Number(row.stock_count ?? 0));
  const stockStatus: StockStatus =
    (row.stock_status as StockStatus) ||
    (stockCount === 0 ? 'Out of Stock' : stockCount <= 8 ? 'Low Stock' : 'In Stock');
  const price = Number(row.price ?? 0);
  const originalPrice = row.original_price ? Number(row.original_price) : undefined;
  const normalizedOriginal =
    originalPrice && originalPrice > price ? originalPrice : undefined;
  const computedDiscount = computeDiscountPercent(
    price,
    normalizedOriginal,
    row.discount_percent !== null && row.discount_percent !== undefined
      ? Number(row.discount_percent)
      : undefined
  );

  const rawColors = Array.isArray(row.colors) && row.colors.length > 0
    ? (row.colors as ProductColorOption[])
    : [{ name: 'Warm Ivory', hex: '#EAE3D2' }];
  const rawSizes = Array.isArray(row.sizes) && row.sizes.length > 0
    ? (row.sizes as string[])
    : ['XS', 'S', 'M', 'L', 'XL'];

  const { primaryImage, imageUrls } = normalizeImageUrls(
    row.primary_image ? String(row.primary_image) : undefined,
    row.image_urls
  );

  const rawFocal = row.image_focal_position
    ? String(row.image_focal_position).trim()
    : '';
  const idStr = String(row.id);
  const cachedSpecs = readExtendedSpecsCache()[idStr];

  const dbFitDetails = row.fit_details ? String(row.fit_details).trim() : '';
  const dbDesignDetails = row.design_details ? String(row.design_details).trim() : '';
  const dbFabricStory = row.fabric_story ? String(row.fabric_story).trim() : '';
  const dbSizeMeasurements = row.size_measurements ? String(row.size_measurements).trim() : '';
  const dbSizeInventory = parseSizeInventory(row.size_inventory);

  return {
    id: idStr,
    sku: String(row.sku ?? ''),
    slug: String(row.slug ?? ''),
    name: String(row.name ?? ''),
    category,
    categoryId: row.category_id ? String(row.category_id) : undefined,
    categoryLabel: String(catRel?.name || CATEGORY_LABEL_MAP[category]),
    price,
    originalPrice: normalizedOriginal,
    discountPercent: computedDiscount > 0 ? computedDiscount : undefined,
    description: String(row.description ?? ''),
    fabric: String(row.fabric ?? ''),
    careInstructions: String(row.care_instructions ?? ''),
    sizes: rawSizes,
    colors: rawColors,
    stockStatus,
    stockCount,
    rating: Math.min(5, Math.max(0, Number(row.rating ?? 0))),
    reviewCount: Math.max(0, Number(row.review_count ?? 0)),
    isNewArrival: Boolean(row.is_new_arrival),
    isBestSeller: Boolean(row.is_best_seller),
    isTrending: Boolean(row.is_trending),
    isActive: row.is_active === undefined ? true : Boolean(row.is_active),
    popularityScore: Number(row.popularity_score ?? 50),
    createdAt: String(row.created_at ?? new Date().toISOString().slice(0, 10)).slice(
      0,
      10
    ),
    primaryImage,
    imageUrls,
    imageFocalPosition: rawFocal || 'object-center',
    fitDetails: dbFitDetails || cachedSpecs?.fitDetails || undefined,
    designDetails: dbDesignDetails || cachedSpecs?.designDetails || undefined,
    fabricStory: dbFabricStory || cachedSpecs?.fabricStory || undefined,
    sizeMeasurements: dbSizeMeasurements || cachedSpecs?.sizeMeasurements || undefined,
    sizeInventory: dbSizeInventory ?? cachedSpecs?.sizeInventory,
    silhouette:
      (row.silhouette as Product['silhouette']) ||
      (category === 'dresses'
        ? 'dress-midi'
        : category === 'tops'
          ? 'top-oversized'
          : category === 'bottoms'
            ? 'bottom-trousers'
            : category === 'co-ord-sets'
              ? 'coord-printed'
              : category === 'accessories'
                ? 'accessory-scarf'
                : 'kurti-straight'),
    patternType: (row.pattern_type as Product['patternType']) || 'solid',
    accentHex: row.accent_hex ? String(row.accent_hex) : rawColors[0]?.hex || '#321A3D',
  };
}

export async function fetchStorefrontProducts(): Promise<{
  products: Product[];
  tablesReady: boolean;
  error?: string;
}> {
  const client = await ensureSupabaseClient();
  if (!client) {
    return {
      products: [],
      tablesReady: false,
      error: 'Supabase is not configured.',
    };
  }

  const { data, error } = await client
    .from('products')
    .select(
      `
      *,
      categories (slug, name)
    `
    )
    .eq('is_active', true)
    .order('created_at', { ascending: false });

  if (error) {
    return {
      products: [],
      tablesReady: false,
      error: isMissingRelationError(error)
        ? 'Supabase products table has not been created yet.'
        : error.message,
    };
  }

  return {
    tablesReady: true,
    products: (data ?? []).map((row) => mapProductRow(row as Record<string, unknown>)),
  };
}

export async function fetchAdminProducts(): Promise<{
  products: Product[];
  tablesReady: boolean;
  error?: string;
}> {
  const client = await ensureSupabaseClient();
  if (!client) {
    return {
      products: [],
      tablesReady: false,
      error: 'Supabase is not configured.',
    };
  }

  const { data, error } = await client
    .from('products')
    .select(
      `
      *,
      categories (slug, name)
    `
    )
    .order('created_at', { ascending: false });

  if (error) {
    return {
      products: [],
      tablesReady: false,
      error: isMissingRelationError(error)
        ? 'Supabase products table has not been created yet.'
        : error.message,
    };
  }

  return {
    tablesReady: true,
    products: (data ?? []).map((row) => mapProductRow(row as Record<string, unknown>)),
  };
}

export async function fetchStorefrontCategories(): Promise<{
  categories: AdminCategoryRecord[];
  tablesReady: boolean;
  error?: string;
}> {
  const client = await ensureSupabaseClient();
  if (!client) {
    return {
      categories: [],
      tablesReady: false,
      error: 'Supabase is not configured.',
    };
  }

  const { data, error } = await client
    .from('categories')
    .select('id, slug, name, description, image_url, display_order, is_active')
    .order('display_order', { ascending: true });

  if (error) {
    return {
      categories: [],
      tablesReady: false,
      error: isMissingRelationError(error)
        ? 'Supabase categories table has not been created yet.'
        : error.message,
    };
  }

  return {
    tablesReady: true,
    categories: (data ?? []).map((row) => {
      const slug = String(row.slug || 'kurtis') as CategorySlug;
      return {
        id: String(row.id),
        slug,
        name: String(row.name || CATEGORY_LABEL_MAP[slug] || slug),
        description: String(row.description ?? ''),
        imageUrl: row.image_url ? String(row.image_url) : undefined,
        displayOrder: Number(row.display_order ?? 0),
        isActive: row.is_active === undefined ? true : Boolean(row.is_active),
      };
    }),
  };
}

export async function upsertAdminProductInSupabase(
  product: Product,
  isNew: boolean
): Promise<{ product?: Product; error?: string; missingTables?: boolean }> {
  const client = await ensureSupabaseClient();
  if (!client) return { error: 'Supabase is not configured.' };

  // Validate discount_percent against DB check constraint (0..95)
  const originalPrice =
    product.originalPrice && product.originalPrice > product.price
      ? product.originalPrice
      : null;

  if (originalPrice) {
    const rawDiscount = Math.round(
      ((originalPrice - product.price) / originalPrice) * 100
    );
    if (rawDiscount > 95) {
      return {
        error: 'Discount cannot exceed 95%. Please adjust Price or Original Price.',
      };
    }
  }
  if (
    typeof product.discountPercent === 'number' &&
    (product.discountPercent < 0 || product.discountPercent > 95)
  ) {
    return { error: 'Discount percentage must be between 0% and 95%.' };
  }

  // Resolve required NOT NULL category_id by slug
  const { data: catRow, error: catErr } = await client
    .from('categories')
    .select('id')
    .eq('slug', product.category)
    .maybeSingle();

  if (catErr) {
    if (isMissingRelationError(catErr)) {
      return { missingTables: true, error: 'Database categories table not created yet.' };
    }
    return { error: catErr.message };
  }

  const resolvedCategoryId = catRow?.id ?? product.categoryId;
  if (!resolvedCategoryId) {
    return {
      error: `Category "${product.category}" was not found in the Supabase categories table.`,
    };
  }

  const { primaryImage, imageUrls } = normalizeImageUrls(
    product.primaryImage,
    product.imageUrls
  );
  const discountPercent = computeDiscountPercent(
    product.price,
    originalPrice ?? undefined,
    product.discountPercent
  );

  const payload = {
    sku: product.sku.trim(),
    slug: product.slug.trim(),
    name: product.name.trim(),
    category_id: resolvedCategoryId,
    price: Math.max(1, Math.round(product.price)),
    original_price: originalPrice ? Math.round(originalPrice) : null,
    discount_percent: discountPercent,
    description: product.description.trim(),
    fabric: product.fabric.trim(),
    care_instructions: product.careInstructions.trim(),
    sizes: product.sizes,
    colors: product.colors,
    stock_status: product.stockStatus,
    stock_count: Math.max(0, Math.round(product.stockCount)),
    rating: Math.min(5, Math.max(0, Number(product.rating ?? 4.8))),
    is_new_arrival: Boolean(product.isNewArrival),
    is_best_seller: Boolean(product.isBestSeller),
    is_trending: Boolean(product.isTrending),
    is_active: product.isActive ?? true,
    popularity_score: Number.isFinite(product.popularityScore)
      ? product.popularityScore
      : 50,
    primary_image: primaryImage ?? null,
    image_urls: imageUrls,
    image_focal_position: product.imageFocalPosition?.trim() || 'object-center',
    silhouette: product.silhouette,
    pattern_type: product.patternType ?? 'solid',
    accent_hex: product.accentHex ?? product.colors[0]?.hex ?? '#8C5A3C',
  };

  const extendedSpecs: ExtendedProductSpecs = {
    fitDetails: product.fitDetails?.trim() || undefined,
    designDetails: product.designDetails?.trim() || undefined,
    fabricStory: product.fabricStory?.trim() || undefined,
    sizeMeasurements: product.sizeMeasurements?.trim() || undefined,
    sizeInventory: product.sizeInventory,
  };

  let savedRow: Record<string, unknown> | null = null;

  if (isNew) {
    const { data, error } = await client
      .from('products')
      .insert(payload)
      .select('*, categories(slug, name)')
      .single();

    if (error) {
      if (isMissingRelationError(error)) {
        return { missingTables: true, error: 'Products table not created yet.' };
      }
      return { error: error.message };
    }
    savedRow = data as Record<string, unknown>;
  } else {
    const { data, error } = await client
      .from('products')
      .update({
        ...payload,
        updated_at: new Date().toISOString(),
      })
      .eq('id', product.id)
      .select('*, categories(slug, name)')
      .single();

    if (error) {
      if (isMissingRelationError(error)) {
        return { missingTables: true, error: 'Products table not created yet.' };
      }
      return { error: error.message };
    }
    savedRow = data as Record<string, unknown>;
  }

  const savedId = String(savedRow.id);
  writeExtendedSpecsCache(savedId, extendedSpecs);

  // Attempt persisting optional extended atelier fields when those columns exist in Supabase
  const hasExtendedData = Boolean(
    extendedSpecs.fitDetails ||
      extendedSpecs.designDetails ||
      extendedSpecs.fabricStory ||
      extendedSpecs.sizeMeasurements ||
      extendedSpecs.sizeInventory
  );
  if (hasExtendedData) {
    const { data: extData, error: extErr } = await client
      .from('products')
      .update({
        fit_details: extendedSpecs.fitDetails ?? null,
        design_details: extendedSpecs.designDetails ?? null,
        fabric_story: extendedSpecs.fabricStory ?? null,
        size_measurements: extendedSpecs.sizeMeasurements ?? null,
        size_inventory: extendedSpecs.sizeInventory ?? null,
      })
      .eq('id', savedId)
      .select('*, categories(slug, name)')
      .single();

    if (!extErr && extData) {
      savedRow = extData as Record<string, unknown>;
    }
  }

  return { product: mapProductRow(savedRow) };
}

export async function deleteAdminProductInSupabase(
  productId: string
): Promise<{ error?: string; missingTables?: boolean }> {
  const client = await ensureSupabaseClient();
  if (!client) return { error: 'Supabase is not configured.' };
  const { error } = await client.from('products').delete().eq('id', productId);
  if (error) {
    if (isMissingRelationError(error)) {
      return { missingTables: true, error: 'Products table not created yet.' };
    }
    return { error: error.message };
  }
  return {};
}

export async function fetchCustomerAddresses(userId: string): Promise<{
  addresses: SavedAddress[];
  tablesReady: boolean;
}> {
  const client = await ensureSupabaseClient();
  if (!client) return { addresses: [], tablesReady: false };

  const { data, error } = await client
    .from('addresses')
    .select('*')
    .eq('user_id', userId)
    .order('is_default', { ascending: false })
    .order('created_at', { ascending: false });

  if (error) {
    if (isMissingRelationError(error)) {
      return { addresses: [], tablesReady: false };
    }
    throw new Error(error.message);
  }

  return {
    tablesReady: true,
    addresses: (data ?? []).map((row) => ({
      id: row.id,
      userId: row.user_id,
      label: row.label,
      recipientName: row.recipient_name,
      phone: row.phone,
      addressLine1: row.address_line_1,
      addressLine2: row.address_line_2 ?? '',
      city: row.city,
      state: row.state,
      pinCode: row.pin_code,
      isDefault: Boolean(row.is_default),
    })),
  };
}

export async function saveCustomerAddress(
  userId: string,
  addr: Omit<SavedAddress, 'id' | 'userId'>
): Promise<{ address?: SavedAddress; error?: string }> {
  const client = await ensureSupabaseClient();
  if (!client) return { error: 'Supabase client is not configured.' };

  if (addr.isDefault) {
    await client
      .from('addresses')
      .update({ is_default: false })
      .eq('user_id', userId);
  }

  const { data, error } = await client
    .from('addresses')
    .insert({
      user_id: userId,
      label: addr.label.trim() || 'Home',
      recipient_name: addr.recipientName.trim(),
      phone: addr.phone.trim(),
      address_line_1: addr.addressLine1.trim(),
      address_line_2: addr.addressLine2?.trim() || '',
      city: addr.city.trim(),
      state: addr.state.trim(),
      pin_code: addr.pinCode.trim(),
      is_default: addr.isDefault,
    })
    .select('*')
    .single();

  if (error) {
    return {
      error: isMissingRelationError(error)
        ? 'The addresses table is not created in Supabase yet. Run the SQL migration first.'
        : error.message,
    };
  }

  return {
    address: {
      id: data.id,
      userId: data.user_id,
      label: data.label,
      recipientName: data.recipient_name,
      phone: data.phone,
      addressLine1: data.address_line_1,
      addressLine2: data.address_line_2 ?? '',
      city: data.city,
      state: data.state,
      pinCode: data.pin_code,
      isDefault: Boolean(data.is_default),
    },
  };
}

export async function deleteCustomerAddress(
  addressId: string
): Promise<{ error?: string }> {
  const client = await ensureSupabaseClient();
  if (!client) return { error: 'Supabase client is not configured.' };
  const { error } = await client.from('addresses').delete().eq('id', addressId);
  return error ? { error: error.message } : {};
}

export async function fetchCustomerOrders(userId: string): Promise<{
  orders: OrderRecord[];
  tablesReady: boolean;
}> {
  const client = await ensureSupabaseClient();
  if (!client) return { orders: [], tablesReady: false };

  const { data, error } = await client
    .from('orders')
    .select(
      `
      *,
      order_items (*),
      payments (*)
    `
    )
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) {
    if (isMissingRelationError(error)) {
      return { orders: [], tablesReady: false };
    }
    throw new Error(error.message);
  }

  return {
    tablesReady: true,
    orders: (data ?? []).map((row) => ({
      id: row.id,
      orderNumber: row.order_number,
      userId: row.user_id,
      shippingName: row.shipping_name,
      shippingPhone: row.shipping_phone,
      shippingAddress: row.shipping_address,
      shippingCity: row.shipping_city,
      shippingState: row.shipping_state,
      shippingPinCode: row.shipping_pin_code,
      notes: row.notes ?? '',
      subtotal: row.subtotal,
      shippingFee: row.shipping_fee,
      codFee:
        row.cod_fee !== undefined && row.cod_fee !== null ? Number(row.cod_fee) : 0,
      paymentMethod: (row.payment_method as 'prepaid' | 'cod' | undefined) ?? 'prepaid',
      refusedDeductionApplied: Boolean(row.refused_deduction_applied),
      totalAmount: row.total_amount,
      orderStatus: row.order_status,
      paymentStatus: row.payment_status,
      trackingNumber: row.tracking_number ?? '',
      courierName: row.courier_name ?? '',
      dispatchedAt: row.dispatched_at ? String(row.dispatched_at) : null,
      deliveredAt: row.delivered_at ? String(row.delivered_at) : null,
      updatedAt: row.updated_at ? String(row.updated_at) : undefined,
      createdAt: row.created_at,
      items: Array.isArray(row.order_items)
        ? row.order_items.map((item: Record<string, unknown>) => ({
            id: String(item.id),
            productId: (item.product_id as string | null) ?? null,
            productName: String(item.product_name),
            sku: String(item.sku),
            selectedSize: String(item.selected_size),
            selectedColorName: String(item.selected_color_name),
            unitPrice: Number(item.unit_price),
            quantity: Number(item.quantity),
            lineTotal: Number(item.line_total),
            isSaleItem: Boolean(item.is_sale_item),
          }))
        : [],
      payment:
        Array.isArray(row.payments) && row.payments[0]
          ? {
              id: String(row.payments[0].id),
              provider: String(row.payments[0].provider),
              razorpayOrderId: (row.payments[0].razorpay_order_id as string | null) ?? null,
              razorpayPaymentId:
                (row.payments[0].razorpay_payment_id as string | null) ?? null,
              amountPaise: Number(row.payments[0].amount_paise),
              currency: String(row.payments[0].currency),
              method: (row.payments[0].method as string | null) ?? null,
              status: row.payments[0].status,
              verifiedAt: (row.payments[0].verified_at as string | null) ?? null,
            }
          : null,
    })),
  };
}

export async function fetchAdminOrders(): Promise<{
  orders: AdminOrderRecord[];
  tablesReady: boolean;
}> {
  const client = await ensureSupabaseClient();
  if (!client) return { orders: [], tablesReady: false };

  const { data, error } = await client
    .from('orders')
    .select(
      `
      *,
      order_items (id, quantity),
      payments (razorpay_payment_id)
    `
    )
    .order('created_at', { ascending: false });

  if (error) {
    if (isMissingRelationError(error)) {
      return { orders: [], tablesReady: false };
    }
    return { orders: [], tablesReady: false };
  }

  return {
    tablesReady: true,
    orders: (data ?? []).map((row) => {
      const itemsArr = Array.isArray(row.order_items) ? row.order_items : [];
      const itemsCount = itemsArr.reduce(
        (sum: number, item: { quantity?: number }) => sum + Number(item.quantity ?? 1),
        0
      );
      const payArr = Array.isArray(row.payments) ? row.payments : [];
      return {
        id: String(row.id),
        orderNumber: String(row.order_number),
        customerName: String(row.shipping_name),
        mobile: String(row.shipping_phone),
        city: String(row.shipping_city),
        itemsCount,
        totalAmount: Number(row.total_amount),
        paymentStatus: row.payment_status,
        razorpayPaymentId: payArr[0]?.razorpay_payment_id ?? undefined,
        status: row.order_status,
        courierName: row.courier_name ?? '',
        trackingNumber: row.tracking_number ?? '',
        createdAt: String(row.created_at).slice(0, 16).replace('T', ' '),
      };
    }),
  };
}

export async function updateAdminOrderStatus(
  orderId: string,
  updates: {
    orderStatus: OrderStatus;
    courierName?: string;
    trackingNumber?: string;
  }
): Promise<{ error?: string }> {
  const client = await ensureSupabaseClient();
  if (!client) return { error: 'Supabase is not configured.' };
  const nowIso = new Date().toISOString();
  const basePayload = {
    order_status: updates.orderStatus,
    courier_name: updates.courierName?.trim() || null,
    tracking_number: updates.trackingNumber?.trim() || null,
    updated_at: nowIso,
  };

  const extendedPayload: Record<string, unknown> = { ...basePayload };
  if (updates.orderStatus === 'shipped') {
    extendedPayload.dispatched_at = nowIso;
  } else if (updates.orderStatus === 'delivered') {
    extendedPayload.delivered_at = nowIso;
  }

  const { error } = await client
    .from('orders')
    .update(extendedPayload)
    .eq('id', orderId);

  if (
    error &&
    (error.code === '42703' || error.message?.toLowerCase().includes('column'))
  ) {
    const { error: fallbackErr } = await client
      .from('orders')
      .update(basePayload)
      .eq('id', orderId);
    return fallbackErr ? { error: fallbackErr.message } : {};
  }

  return error ? { error: error.message } : {};
}

export async function fetchAdminCustomers(): Promise<{
  customers: AdminCustomerRecord[];
  tablesReady: boolean;
}> {
  const client = await ensureSupabaseClient();
  if (!client) return { customers: [], tablesReady: false };

  const { data: profiles, error: profErr } = await client
    .from('profiles')
    .select('id, full_name, email, phone, created_at')
    .order('created_at', { ascending: false });

  if (profErr) {
    if (isMissingRelationError(profErr)) {
      return { customers: [], tablesReady: false };
    }
    return { customers: [], tablesReady: false };
  }

  const { data: orders } = await client
    .from('orders')
    .select('user_id, total_amount, shipping_city, created_at');

  const statsMap = new Map<
    string,
    { count: number; spent: number; city: string; lastDate: string }
  >();

  if (Array.isArray(orders)) {
    for (const o of orders) {
      const uid = String(o.user_id);
      const prev = statsMap.get(uid) || {
        count: 0,
        spent: 0,
        city: String(o.shipping_city || '—'),
        lastDate: String(o.created_at).slice(0, 10),
      };
      statsMap.set(uid, {
        count: prev.count + 1,
        spent: prev.spent + Number(o.total_amount || 0),
        city: prev.city !== '—' ? prev.city : String(o.shipping_city || '—'),
        lastDate:
          String(o.created_at).slice(0, 10) > prev.lastDate
            ? String(o.created_at).slice(0, 10)
            : prev.lastDate,
      });
    }
  }

  return {
    tablesReady: true,
    customers: (profiles ?? []).map((p) => {
      const st = statsMap.get(String(p.id));
      return {
        id: String(p.id),
        name: String(p.full_name || 'Customer'),
        mobile: String(p.phone || '—'),
        email: String(p.email || ''),
        city: st?.city || '—',
        ordersCount: st?.count ?? 0,
        totalSpent: st?.spent ?? 0,
        lastOrderDate: st?.lastDate || String(p.created_at).slice(0, 10),
      };
    }),
  };
}

export async function uploadProductImageToStorage(
  file: File
): Promise<{ publicUrl?: string; error?: string }> {
  const client = await ensureSupabaseClient();
  if (!client) return { error: 'Supabase is not configured.' };
  const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
  const filePath = `products/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

  const { error: uploadErr } = await client.storage
    .from('product-images')
    .upload(filePath, file, { upsert: false });

  if (uploadErr) {
    return { error: uploadErr.message };
  }

  const { data } = client.storage.from('product-images').getPublicUrl(filePath);
  return { publicUrl: data.publicUrl };
}

function mapReviewRow(row: Record<string, unknown>): ProductReviewRecord {
  return {
    id: String(row.id),
    productId: String(row.product_id),
    userId: String(row.user_id),
    reviewerName: String(row.reviewer_name || 'Verified Customer'),
    rating: Math.min(5, Math.max(1, Number(row.rating ?? 5))),
    title: String(row.title ?? ''),
    comment: String(row.comment ?? ''),
    isVerifiedBuyer: Boolean(row.is_verified_buyer),
    isApproved: row.is_approved === undefined ? true : Boolean(row.is_approved),
    createdAt: String(row.created_at ?? new Date().toISOString()).slice(0, 10),
  };
}

export async function fetchProductReviews(productId: string): Promise<{
  reviews: ProductReviewRecord[];
  tablesReady: boolean;
}> {
  const client = await ensureSupabaseClient();
  if (!client) return { reviews: [], tablesReady: false };

  const { data, error } = await client
    .from('product_reviews')
    .select('*')
    .eq('product_id', productId)
    .eq('is_approved', true)
    .order('created_at', { ascending: false });

  if (error) {
    if (isMissingRelationError(error)) {
      return { reviews: [], tablesReady: false };
    }
    return { reviews: [], tablesReady: false };
  }

  return {
    tablesReady: true,
    reviews: (data ?? []).map((row) => mapReviewRow(row as Record<string, unknown>)),
  };
}

export async function fetchRecentApprovedReviews(limit = 3): Promise<{
  reviews: Array<ProductReviewRecord & { productName?: string }>;
  tablesReady: boolean;
}> {
  const client = await ensureSupabaseClient();
  if (!client) return { reviews: [], tablesReady: false };

  const { data, error } = await client
    .from('product_reviews')
    .select('*, products(name)')
    .eq('is_approved', true)
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) {
    return { reviews: [], tablesReady: false };
  }

  return {
    tablesReady: true,
    reviews: (data ?? []).map((row) => {
      const rec = row as Record<string, unknown>;
      const prodRel = rec.products as { name?: string } | null;
      return {
        ...mapReviewRow(rec),
        productName: prodRel?.name ? String(prodRel.name) : undefined,
      };
    }),
  };
}

export async function fetchAdminProductReviews(): Promise<{
  reviews: Array<ProductReviewRecord & { productName?: string }>;
  tablesReady: boolean;
}> {
  const client = await ensureSupabaseClient();
  if (!client) return { reviews: [], tablesReady: false };

  const { data, error } = await client
    .from('product_reviews')
    .select('*, products(name)')
    .order('created_at', { ascending: false });

  if (error) {
    return { reviews: [], tablesReady: false };
  }

  return {
    tablesReady: true,
    reviews: (data ?? []).map((row) => {
      const rec = row as Record<string, unknown>;
      const prodRel = rec.products as { name?: string } | null;
      return {
        ...mapReviewRow(rec),
        productName: prodRel?.name ? String(prodRel.name) : undefined,
      };
    }),
  };
}

export async function submitProductReview(input: {
  productId: string;
  userId: string;
  reviewerName: string;
  rating: number;
  title: string;
  comment: string;
}): Promise<{ review?: ProductReviewRecord; error?: string; missingTable?: boolean }> {
  const client = await ensureSupabaseClient();
  if (!client) return { error: 'Supabase is not configured.' };

  // Check if the authenticated customer actually purchased this item
  let isVerifiedBuyer = false;
  try {
    const { data: userOrders } = await client
      .from('orders')
      .select('id, payment_status, order_items(product_id)')
      .eq('user_id', input.userId)
      .eq('payment_status', 'paid');

    if (Array.isArray(userOrders)) {
      isVerifiedBuyer = userOrders.some((ord) => {
        const items = (ord as { order_items?: Array<{ product_id?: string }> }).order_items;
        return Array.isArray(items) && items.some((it) => it.product_id === input.productId);
      });
    }
  } catch {
    isVerifiedBuyer = false;
  }

  const { data, error } = await client
    .from('product_reviews')
    .insert({
      product_id: input.productId,
      user_id: input.userId,
      reviewer_name: input.reviewerName.trim(),
      rating: Math.min(5, Math.max(1, Math.round(input.rating))),
      title: input.title.trim(),
      comment: input.comment.trim(),
      is_verified_buyer: isVerifiedBuyer,
      is_approved: false,
    })
    .select('*')
    .single();

  if (error) {
    if (isMissingRelationError(error)) {
      return {
        missingTable: true,
        error:
          'Customer reviews table (product_reviews) has not been created in Supabase yet.',
      };
    }
    return { error: error.message };
  }

  return { review: mapReviewRow(data as Record<string, unknown>) };
}

export async function updateAdminReviewApproval(
  reviewId: string,
  isApproved: boolean
): Promise<{ error?: string }> {
  const client = await ensureSupabaseClient();
  if (!client) return { error: 'Supabase is not configured.' };
  const { error } = await client
    .from('product_reviews')
    .update({ is_approved: isApproved })
    .eq('id', reviewId);
  return error ? { error: error.message } : {};
}

export async function deleteAdminReview(
  reviewId: string
): Promise<{ error?: string }> {
  const client = await ensureSupabaseClient();
  if (!client) return { error: 'Supabase is not configured.' };
  const { error } = await client.from('product_reviews').delete().eq('id', reviewId);
  return error ? { error: error.message } : {};
}

