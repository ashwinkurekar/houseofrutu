export type CategorySlug =
  | 'kurtis'
  | 'dresses'
  | 'tops'
  | 'bottoms'
  | 'co-ord-sets'
  | 'accessories';

export type StockStatus = 'In Stock' | 'Low Stock' | 'Out of Stock';

export type OrderStatus =
  | 'pending_payment'
  | 'confirmed'
  | 'packed'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded';

export interface ProductColorOption {
  name: string;
  hex: string;
}

export type GarmentSilhouette =
  | 'kurti-straight'
  | 'kurti-anarkali'
  | 'kurti-embroidered'
  | 'dress-summer'
  | 'dress-midi'
  | 'top-ribbed'
  | 'top-oversized'
  | 'bottom-trousers'
  | 'bottom-straight'
  | 'bottom-palazzo'
  | 'coord-printed'
  | 'accessory-scarf'
  | 'accessory-belt';

export interface Product {
  id: string;
  sku: string;
  slug: string;
  name: string;
  category: CategorySlug;
  categoryId?: string;
  categoryLabel: string;
  price: number;
  originalPrice?: number;
  discountPercent?: number;
  description: string;
  fabric: string;
  careInstructions: string;
  sizes: string[];
  colors: ProductColorOption[];
  stockStatus: StockStatus;
  stockCount: number;
  rating: number;
  reviewCount: number;
  isNewArrival?: boolean;
  isBestSeller?: boolean;
  isTrending?: boolean;
  popularityScore: number;
  createdAt: string;
  /** Primary studio photograph if available, otherwise uses bespoke garment silhouette plate */
  primaryImage?: string;
  /** Ordered list of product image URLs (mirrors products.image_urls text[]) */
  imageUrls?: string[];
  /** Optional alternate photograph or focal position */
  imageFocalPosition?: string;
  /** Whether product is visible on storefront (mirrors products.is_active) */
  isActive?: boolean;
  /** Optional fit & silhouette notes supplied via Admin */
  fitDetails?: string;
  /** Optional embroidery & design details supplied via Admin */
  designDetails?: string;
  /** Optional fabric story supplied via Admin */
  fabricStory?: string;
  /** Optional product-specific size measurements supplied via Admin */
  sizeMeasurements?: string;
  /** Optional per-size inventory quantities (e.g., { XS: 4, S: 8 }) */
  sizeInventory?: Record<string, number>;
  /** Bespoke studio SVG garment illustration type for rich, distinct product visuals */
  silhouette: GarmentSilhouette;
  patternType?: 'floral' | 'geometric' | 'solid' | 'striped' | 'embroidered';
  accentHex?: string;
}

export interface ProductReviewRecord {
  id: string;
  productId: string;
  userId: string;
  reviewerName: string;
  rating: number;
  title: string;
  comment: string;
  isVerifiedBuyer: boolean;
  isApproved: boolean;
  createdAt: string;
}

export interface CartItem {
  cartItemId: string;
  productId: string;
  sku: string;
  slug: string;
  name: string;
  categoryLabel: string;
  price: number;
  originalPrice?: number;
  selectedSize: string;
  selectedColor: ProductColorOption;
  quantity: number;
  primaryImage?: string;
  silhouette: GarmentSilhouette;
  patternType?: 'floral' | 'geometric' | 'solid' | 'striped' | 'embroidered';
  accentHex?: string;
}

export interface CustomerProfile {
  id: string;
  fullName: string;
  email: string;
  phone: string;
}

export interface SavedAddress {
  id: string;
  userId?: string;
  label: string;
  recipientName: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  pinCode: string;
  isDefault: boolean;
}

export interface OrderItemRecord {
  id: string;
  productId: string | null;
  productName: string;
  sku: string;
  selectedSize: string;
  selectedColorName: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface PaymentRecord {
  id: string;
  provider: string;
  razorpayOrderId: string | null;
  razorpayPaymentId: string | null;
  amountPaise: number;
  currency: string;
  method: string | null;
  status: 'created' | 'authorized' | 'captured' | 'failed' | 'refunded';
  verifiedAt: string | null;
}

export interface OrderRecord {
  id: string;
  orderNumber: string;
  userId: string;
  shippingName: string;
  shippingPhone: string;
  shippingAddress: string;
  shippingCity: string;
  shippingState: string;
  shippingPinCode: string;
  notes?: string;
  subtotal: number;
  shippingFee: number;
  totalAmount: number;
  orderStatus: OrderStatus;
  paymentStatus: PaymentStatus;
  trackingNumber?: string;
  courierName?: string;
  createdAt: string;
  items?: OrderItemRecord[];
  payment?: PaymentRecord | null;
}

export interface AdminCategoryRecord {
  id: string;
  name: string;
  slug: CategorySlug;
  description: string;
  imageUrl?: string;
  displayOrder: number;
  isActive?: boolean;
}

export interface AdminOrderRecord {
  id: string;
  orderNumber: string;
  customerName: string;
  mobile: string;
  city: string;
  itemsCount: number;
  totalAmount: number;
  paymentStatus: PaymentStatus;
  razorpayPaymentId?: string;
  status: OrderStatus;
  trackingNumber?: string;
  courierName?: string;
  createdAt: string;
}

export interface AdminCustomerRecord {
  id: string;
  name: string;
  mobile: string;
  email: string;
  city: string;
  ordersCount: number;
  totalSpent: number;
  lastOrderDate: string;
}
