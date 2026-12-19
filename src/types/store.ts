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
  isSaleItem?: boolean;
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
  codFee?: number;
  paymentMethod?: 'prepaid' | 'cod';
  refusedDeductionApplied?: boolean;
  totalAmount: number;
  orderStatus: OrderStatus;
  paymentStatus: PaymentStatus;
  trackingNumber?: string;
  courierName?: string;
  dispatchedAt?: string | null;
  deliveredAt?: string | null;
  updatedAt?: string | null;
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

export type OrderRequestType =
  | 'cancellation'
  | 'return'
  | 'exchange'
  | 'damaged_incorrect';

export type OrderRequestStatus =
  | 'submitted'
  | 'under_review'
  | 'approved'
  | 'rejected'
  | 'pickup_scheduled'
  | 'product_received'
  | 'inspection_completed'
  | 'refund_processing'
  | 'refund_completed'
  | 'exchange_processing'
  | 'exchange_completed'
  | 'cancelled';

export interface OrderRequestEventRecord {
  id: string;
  requestId: string;
  actorRole: 'customer' | 'admin' | 'system';
  oldStatus: string | null;
  newStatus: string;
  note: string;
  customerVisible: boolean;
  createdAt: string;
}

export interface OrderRequestEvidenceFile {
  path: string;
  signedUrl?: string | null;
}

export interface OrderRequestRecord {
  id: string;
  orderId: string;
  orderNumber: string;
  orderItemId: string | null;
  userId: string;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  orderPaymentStatus?: string;
  orderStatus?: string;
  orderTotalAmount?: number;
  orderRefusedDeductionApplied?: boolean;
  requestType: OrderRequestType;
  reason: string;
  description: string;
  productName: string | null;
  originalSize: string | null;
  requestedSize: string | null;
  isSaleItem: boolean;
  evidencePaths: string[];
  evidenceFiles?: OrderRequestEvidenceFile[];
  status: OrderRequestStatus;
  rejectionReason: string | null;
  adminNotes?: string | null;
  pickupDetails: string | null;
  inspectionNotes: string | null;
  refundReference: string | null;
  refundAmount: number | null;
  refundDeduction: number;
  replacementCourier: string | null;
  replacementTracking: string | null;
  isReadByAdmin?: boolean;
  events?: OrderRequestEventRecord[];
  createdAt: string;
  updatedAt: string;
}

export interface ContactInquiryRecord {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  orderNumber: string;
  message: string;
  status: 'new' | 'in_progress' | 'resolved';
  adminNotes: string;
  isReadByAdmin: boolean;
  createdAt: string;
  updatedAt: string;
}
