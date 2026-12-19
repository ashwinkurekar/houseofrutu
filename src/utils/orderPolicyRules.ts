/**
 * Shared pure business-rule helpers for HOUSE OF RUTU shipping, COD,
 * cancellation, return, size exchange, and damaged/incorrect product policies.
 * Used identically on the frontend for UX clarity and on the server as the
 * authoritative enforcement layer.
 */

export const POLICY_CONSTANTS = {
  freeShippingThreshold: 999,
  standardShippingFee: 49,
  codFee: 49,
  refusedPrepaidCancellationFee: 49,
  regularReturnWindowDays: 7,
  damageReportWindowHours: 48,
  maxDeliveryAttempts: 3,
  orderProcessingWorkingDays: '1–3 working days',
  estimatedDeliveryWorkingDays: '3–7 working days after dispatch',
  supportResponseWorkingDays: 2,
  inspectionWorkingDays: 3,
  refundProcessingWorkingDays: '5–7 working days',
  grievanceAckHours: 48,
} as const;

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

export const REQUEST_TYPE_LABELS: Record<OrderRequestType, string> = {
  cancellation: 'Cancellation Request',
  return: 'Return Request',
  exchange: 'Size Exchange Request',
  damaged_incorrect: 'Damaged / Incorrect Product',
};

export const REQUEST_STATUS_META: Record<
  OrderRequestStatus,
  { label: string; description: string }
> = {
  submitted: {
    label: 'Submitted',
    description: 'Your request has been received and awaits review.',
  },
  under_review: {
    label: 'Under Review',
    description: 'Our support team is reviewing your request details.',
  },
  approved: {
    label: 'Approved',
    description: 'Your request has been approved for the next step.',
  },
  rejected: {
    label: 'Rejected',
    description: 'This request could not be approved under the applicable policy.',
  },
  pickup_scheduled: {
    label: 'Pickup Scheduled',
    description: 'Reverse pickup has been arranged for your parcel.',
  },
  product_received: {
    label: 'Product Received',
    description: 'We have received the returned item for quality inspection.',
  },
  inspection_completed: {
    label: 'Inspection Completed',
    description: 'Quality inspection is complete.',
  },
  refund_processing: {
    label: 'Refund Processing',
    description:
      'Your refund is being processed by HOUSE OF RUTU. Bank or payment-provider settlement may take additional time.',
  },
  refund_completed: {
    label: 'Refund Completed',
    description: 'Your refund has been confirmed and issued with a reference ID.',
  },
  exchange_processing: {
    label: 'Exchange Processing',
    description: 'Your replacement size is being prepared for dispatch.',
  },
  exchange_completed: {
    label: 'Exchange Completed',
    description: 'Your replacement exchange has been completed.',
  },
  cancelled: {
    label: 'Cancelled',
    description: 'This request or order has been cancelled.',
  },
};

export const DISPATCHED_OR_LATER_STATUSES = new Set([
  'shipped',
  'delivered',
  'cancelled',
]);

export interface FeeBreakdown {
  subtotal: number;
  shippingFee: number;
  codFee: number;
  combinedShippingAndCod: number;
  totalAmount: number;
}

/**
 * Calculates shipping and COD charges separately (never combined into one unexplained fee).
 * - Orders >= ₹999: FREE shipping (₹0)
 * - Orders < ₹999: ₹49 shipping
 * - COD: ₹49 per order (separate fee)
 */
export function calculateShippingAndFees(
  subtotal: number,
  paymentMethod: 'prepaid' | 'cod' = 'prepaid'
): FeeBreakdown {
  const safeSubtotal = Math.max(0, Math.round(subtotal));
  if (safeSubtotal === 0) {
    return {
      subtotal: 0,
      shippingFee: 0,
      codFee: 0,
      combinedShippingAndCod: 0,
      totalAmount: 0,
    };
  }
  const shippingFee =
    safeSubtotal >= POLICY_CONSTANTS.freeShippingThreshold
      ? 0
      : POLICY_CONSTANTS.standardShippingFee;
  const codFee = paymentMethod === 'cod' ? POLICY_CONSTANTS.codFee : 0;
  return {
    subtotal: safeSubtotal,
    shippingFee,
    codFee,
    combinedShippingAndCod: shippingFee + codFee,
    totalAmount: safeSubtotal + shippingFee + codFee,
  };
}

/**
 * Calculates refused/undelivered prepaid order refund.
 * Applies a SINGLE total cancellation deduction of ₹49. Never adds a separate shipping deduction.
 */
export function calculateRefusedPrepaidRefund(
  amountPaid: number,
  refusedDeductionAlreadyApplied = false
): { deduction: number; refundAmount: number } {
  const safePaid = Math.max(0, Math.round(amountPaid));
  if (refusedDeductionAlreadyApplied) {
    return { deduction: 0, refundAmount: safePaid };
  }
  const deduction = Math.min(POLICY_CONSTANTS.refusedPrepaidCancellationFee, safePaid);
  return {
    deduction,
    refundAmount: Math.max(0, safePaid - deduction),
  };
}

export interface MinimalRequestRef {
  requestType: OrderRequestType;
  status: OrderRequestStatus;
  orderItemId?: string | null;
}

export function isOrderCancellationEligible(
  orderStatus: string,
  existingRequests: MinimalRequestRef[]
): { eligible: boolean; reason?: string } {
  if (DISPATCHED_OR_LATER_STATUSES.has(orderStatus)) {
    return {
      eligible: false,
      reason:
        orderStatus === 'cancelled'
          ? 'This order is already cancelled.'
          : 'This order has already been dispatched. Normal cancellation is not permitted after dispatch.',
    };
  }
  const hasActive = existingRequests.some(
    (r) =>
      r.requestType === 'cancellation' &&
      r.status !== 'rejected' &&
      r.status !== 'cancelled'
  );
  if (hasActive) {
    return {
      eligible: false,
      reason: 'A cancellation request has already been submitted for this order.',
    };
  }
  return { eligible: true };
}

export function isItemReturnEligible(params: {
  orderStatus: string;
  deliveredAt?: string | null;
  orderUpdatedAt?: string | null;
  isSaleItem: boolean;
  orderItemId: string;
  existingRequests: MinimalRequestRef[];
  now?: Date;
}): { eligible: boolean; reason?: string; isSaleRestriction?: boolean } {
  if (params.orderStatus !== 'delivered') {
    return {
      eligible: false,
      reason: 'Return requests can be submitted only after the order is delivered.',
    };
  }
  if (params.isSaleItem) {
    return {
      eligible: false,
      isSaleRestriction: true,
      reason:
        'Sale and promotional offer items are not eligible for normal returns. You may request one free size exchange per order (subject to stock availability). Statutory rights for damaged, defective, or incorrect items are unaffected.',
    };
  }
  const refDateStr = params.deliveredAt || params.orderUpdatedAt;
  if (refDateStr) {
    const deliveredMs = new Date(refDateStr).getTime();
    const nowMs = (params.now ?? new Date()).getTime();
    const windowMs = POLICY_CONSTANTS.regularReturnWindowDays * 24 * 60 * 60 * 1000;
    if (Number.isFinite(deliveredMs) && nowMs - deliveredMs > windowMs) {
      return {
        eligible: false,
        reason: `The ${POLICY_CONSTANTS.regularReturnWindowDays}-day return window after delivery has closed.`,
      };
    }
  }
  const hasDuplicate = params.existingRequests.some(
    (r) =>
      r.requestType === 'return' &&
      r.orderItemId === params.orderItemId &&
      r.status !== 'rejected' &&
      r.status !== 'cancelled'
  );
  if (hasDuplicate) {
    return {
      eligible: false,
      reason: 'A return request for this item has already been submitted.',
    };
  }
  return { eligible: true };
}

export function isOrderExchangeEligible(params: {
  orderStatus: string;
  existingRequests: MinimalRequestRef[];
}): { eligible: boolean; reason?: string } {
  if (params.orderStatus !== 'delivered') {
    return {
      eligible: false,
      reason: 'Size exchange requests can be submitted after your order is delivered.',
    };
  }
  const hasUsedExchange = params.existingRequests.some(
    (r) =>
      r.requestType === 'exchange' &&
      r.status !== 'rejected' &&
      r.status !== 'cancelled'
  );
  if (hasUsedExchange) {
    return {
      eligible: false,
      reason: 'You have already used the one free size exchange allowed per order.',
    };
  }
  return { eligible: true };
}

export function isDamageReportEligible(params: {
  orderStatus: string;
  deliveredAt?: string | null;
  orderUpdatedAt?: string | null;
  orderItemId?: string | null;
  existingRequests: MinimalRequestRef[];
  now?: Date;
}): { eligible: boolean; reason?: string; pastWindow?: boolean } {
  if (params.orderStatus !== 'delivered') {
    return {
      eligible: false,
      reason: 'Damaged, defective, or incorrect items can be reported after delivery.',
    };
  }
  const refDateStr = params.deliveredAt || params.orderUpdatedAt;
  if (refDateStr) {
    const deliveredMs = new Date(refDateStr).getTime();
    const nowMs = (params.now ?? new Date()).getTime();
    const windowMs = POLICY_CONSTANTS.damageReportWindowHours * 60 * 60 * 1000;
    if (Number.isFinite(deliveredMs) && nowMs - deliveredMs > windowMs) {
      return {
        eligible: false,
        pastWindow: true,
        reason: `The standard ${POLICY_CONSTANTS.damageReportWindowHours}-hour online reporting window has passed. Statutory consumer remedies remain unaffected — please contact our Grievance Officer or support team.`,
      };
    }
  }
  const hasDuplicate = params.existingRequests.some(
    (r) =>
      r.requestType === 'damaged_incorrect' &&
      (!params.orderItemId || r.orderItemId === params.orderItemId) &&
      r.status !== 'rejected' &&
      r.status !== 'cancelled'
  );
  if (hasDuplicate) {
    return {
      eligible: false,
      reason: 'A damaged or incorrect product report has already been submitted for this item.',
    };
  }
  return { eligible: true };
}
