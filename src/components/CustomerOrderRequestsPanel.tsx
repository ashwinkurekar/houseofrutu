import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeftRight,
  Ban,
  CheckCircle2,
  Clock,
  ExternalLink,
  RotateCcw,
  Upload,
  X,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatINR, siteConfig } from '@/src/config/siteConfig';
import { useCatalog } from '@/src/context/AdminDemoContext';
import {
  createCustomerOrderRequest,
  uploadOrderEvidenceFile,
} from '@/src/services/orderRequestService';
import {
  OrderItemRecord,
  OrderRecord,
  OrderRequestRecord,
  OrderRequestType,
} from '@/src/types/store';
import {
  isDamageReportEligible,
  isItemReturnEligible,
  isOrderCancellationEligible,
  isOrderExchangeEligible,
  REQUEST_STATUS_META,
  REQUEST_TYPE_LABELS,
} from '@/src/utils/orderPolicyRules';

interface Props {
  order: OrderRecord;
  requests: OrderRequestRecord[];
  accessToken?: string;
  tablesReady: boolean;
  onRequestCreated: (req: OrderRequestRecord) => void;
}

const CANCEL_REASONS = [
  'Ordered by mistake',
  'Need to change delivery address',
  'Need to change size or colour',
  'No longer needed',
  'Other',
];

const RETURN_REASONS = [
  'Size / fit not suitable',
  'Colour or look different from expectation',
  'Fabric feel / drape not as expected',
  'Changed my mind',
  'Other',
];

const EXCHANGE_REASONS = [
  'Need a larger size',
  'Need a smaller size',
  'Prefer a more relaxed fit',
  'Other size adjustment',
];

const DAMAGE_REASONS = [
  'Product arrived damaged',
  'Stitching / manufacturing defect',
  'Incorrect item received',
  'Incorrect size received',
  'Package tampered / opened in transit',
];

const STATUS_BADGE_CLASSES: Record<string, string> = {
  submitted: 'bg-brand-stone text-brand-purple border-brand-gold/40',
  under_review: 'bg-amber-50 text-amber-900 border-amber-200',
  approved: 'bg-emerald-50 text-emerald-900 border-emerald-200',
  rejected: 'bg-red-50 text-red-900 border-red-200',
  pickup_scheduled: 'bg-sky-50 text-sky-900 border-sky-200',
  product_received: 'bg-indigo-50 text-indigo-900 border-indigo-200',
  inspection_completed: 'bg-indigo-50 text-indigo-900 border-indigo-200',
  refund_processing: 'bg-amber-50 text-amber-900 border-amber-200',
  refund_completed: 'bg-emerald-50 text-emerald-900 border-emerald-200',
  exchange_processing: 'bg-sky-50 text-sky-900 border-sky-200',
  exchange_completed: 'bg-emerald-50 text-emerald-900 border-emerald-200',
  cancelled: 'bg-brand-stone text-brand-charcoal/80 border-brand-charcoal/20',
};

export function CustomerOrderRequestsPanel({
  order,
  requests,
  accessToken,
  tablesReady,
  onRequestCreated,
}: Props) {
  const { products } = useCatalog();
  const [activeModal, setActiveModal] = useState<{
    type: OrderRequestType;
    item?: OrderItemRecord;
  } | null>(null);

  const [reason, setReason] = useState('');
  const [description, setDescription] = useState('');
  const [requestedSize, setRequestedSize] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const minimalRefs = useMemo(
    () =>
      requests.map((r) => ({
        requestType: r.requestType,
        status: r.status,
        orderItemId: r.orderItemId,
      })),
    [requests]
  );

  const cancelCheck = isOrderCancellationEligible(order.orderStatus, minimalRefs);
  const exchangeCheck = isOrderExchangeEligible({
    orderStatus: order.orderStatus,
    existingRequests: minimalRefs,
  });
  const hasSaleItemInOrder = (order.items ?? []).some((i) => i.isSaleItem);

  const openModal = (type: OrderRequestType, item?: OrderItemRecord) => {
    setFormError(null);
    setSuccessMsg(null);
    setSelectedFiles([]);
    setConfirmed(false);
    setDescription('');
    setRequestedSize('');
    if (type === 'cancellation') setReason(CANCEL_REASONS[0]);
    else if (type === 'return') setReason(RETURN_REASONS[0]);
    else if (type === 'exchange') setReason(EXCHANGE_REASONS[0]);
    else setReason(DAMAGE_REASONS[0]);
    setActiveModal({ type, item });
  };

  const closeModal = () => {
    if (submitting) return;
    setActiveModal(null);
    setFormError(null);
  };

  const replacementSizeOptions = useMemo(() => {
    if (!activeModal?.item) return ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
    const prod = products.find((p) => p.id === activeModal.item?.productId);
    const list = prod?.sizes && prod.sizes.length > 0 ? prod.sizes : ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
    return list.filter(
      (sz) => sz.toLowerCase() !== (activeModal.item?.selectedSize || '').toLowerCase()
    );
  }, [activeModal, products]);

  const handleFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(e.target.files ?? []).slice(0, 4);
    const invalid = picked.find((f) => {
      const isImg = ['image/jpeg', 'image/png', 'image/webp'].includes(f.type);
      const isVid = ['video/mp4', 'video/webm', 'video/quicktime'].includes(f.type);
      if (!isImg && !isVid) return true;
      if (isImg && f.size > 5 * 1024 * 1024) return true;
      if (isVid && f.size > 20 * 1024 * 1024) return true;
      return false;
    });
    if (invalid) {
      setFormError(
        'Please attach JPG/PNG/WebP images (max 5MB) or MP4/WebM/MOV videos (max 20MB).'
      );
      return;
    }
    setFormError(null);
    setSelectedFiles(picked);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeModal || !accessToken) {
      setFormError('Please sign in again to submit your request.');
      return;
    }
    if (!confirmed) {
      setFormError('Please confirm the policy acknowledgement before submitting.');
      return;
    }
    if (!reason.trim()) {
      setFormError('Please select a reason.');
      return;
    }
    if (activeModal.type === 'exchange' && !requestedSize) {
      setFormError('Please select your preferred replacement size.');
      return;
    }
    if (activeModal.type === 'damaged_incorrect' && description.trim().length < 10) {
      setFormError('Please describe the issue in at least 10 characters.');
      return;
    }

    setFormError(null);
    setSubmitting(true);

    try {
      const uploadedPaths: string[] = [];
      for (const file of selectedFiles) {
        const up = await uploadOrderEvidenceFile(accessToken, order.id, file);
        if (up.error || !up.path) {
          setFormError(up.error || 'Could not upload evidence file. Please try again.');
          setSubmitting(false);
          return;
        }
        uploadedPaths.push(up.path);
      }

      const result = await createCustomerOrderRequest(accessToken, {
        orderId: order.id,
        orderItemId: activeModal.item?.id ?? null,
        requestType: activeModal.type,
        reason: reason.trim(),
        description: description.trim(),
        requestedSize: activeModal.type === 'exchange' ? requestedSize : null,
        evidencePaths: uploadedPaths,
      });

      if (result.error || !result.request) {
        setFormError(result.error || 'Unable to submit request.');
        setSubmitting(false);
        return;
      }

      onRequestCreated(result.request);
      setActiveModal(null);
      setSuccessMsg(
        `Your ${REQUEST_TYPE_LABELS[activeModal.type].toLowerCase()} has been submitted. Track updates below.`
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-4 pt-3 border-t border-brand-stone">
      {/* Item-level sale/regular badges & actions */}
      {order.items && order.items.length > 0 && (
        <div className="space-y-2.5">
          {order.items.map((item) => {
            const retCheck = isItemReturnEligible({
              orderStatus: order.orderStatus,
              deliveredAt: order.deliveredAt,
              orderUpdatedAt: order.updatedAt,
              isSaleItem: Boolean(item.isSaleItem),
              orderItemId: item.id,
              existingRequests: minimalRefs,
            });
            const dmgCheck = isDamageReportEligible({
              orderStatus: order.orderStatus,
              deliveredAt: order.deliveredAt,
              orderUpdatedAt: order.updatedAt,
              orderItemId: item.id,
              existingRequests: minimalRefs,
            });

            return (
              <div
                key={item.id}
                className="p-3 bg-brand-ivory/80 border border-brand-gold/25 rounded-[14px] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium text-brand-charcoal">
                      {item.productName} ({item.selectedSize}, {item.selectedColorName}) ×{' '}
                      {item.quantity}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider border ${
                        item.isSaleItem
                          ? 'bg-brand-gold/20 text-brand-purple border-brand-gold/50'
                          : 'bg-brand-stone text-brand-charcoal/80 border-brand-stone'
                      }`}
                    >
                      {item.isSaleItem ? 'Sale / Offer Item' : 'Regular Item'}
                    </span>
                  </div>
                  <p className="tabular-nums font-medium text-brand-charcoal/75">
                    {formatINR(item.lineTotal)}
                  </p>
                </div>

                {order.orderStatus === 'delivered' && tablesReady && (
                  <div className="flex flex-wrap gap-2 shrink-0">
                    {retCheck.eligible && (
                      <button
                        type="button"
                        onClick={() => openModal('return', item)}
                        className="px-3 py-1.5 rounded-full border border-brand-purple text-brand-purple hover:bg-brand-purple hover:text-brand-ivory text-[11px] font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" />
                        Request Return
                      </button>
                    )}
                    {exchangeCheck.eligible && (
                      <button
                        type="button"
                        onClick={() => openModal('exchange', item)}
                        className="px-3 py-1.5 rounded-full border border-brand-gold text-brand-purple bg-brand-stone hover:bg-brand-gold hover:text-brand-charcoal text-[11px] font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer"
                      >
                        <ArrowLeftRight className="w-3 h-3" />
                        Size Exchange (1 Free)
                      </button>
                    )}
                    {dmgCheck.eligible && (
                      <button
                        type="button"
                        onClick={() => openModal('damaged_incorrect', item)}
                        className="px-3 py-1.5 rounded-full border border-red-300 text-red-800 bg-red-50 hover:bg-red-100 text-[11px] font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer"
                      >
                        <AlertTriangle className="w-3 h-3" />
                        Report Damaged / Incorrect
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Sale item notice when applicable */}
      {hasSaleItemInOrder && (
        <p className="text-[11px] text-brand-purple bg-brand-gold/10 border border-brand-gold/35 rounded-[12px] p-2.5 leading-relaxed">
          Sale / offer items in this order are not eligible for normal returns, but you may request{' '}
          <strong>one (1) free size exchange per order</strong> (subject to stock availability). Statutory consumer rights for damaged, defective, or incorrect items remain unaffected.
        </p>
      )}

      {/* Order-level cancellation action (pre-dispatch only) */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
        <div className="flex flex-wrap items-center gap-2">
          {cancelCheck.eligible && tablesReady && (
            <button
              type="button"
              onClick={() => openModal('cancellation')}
              className="px-3.5 py-2 rounded-full border border-brand-purple text-brand-purple hover:bg-brand-purple hover:text-brand-ivory text-[11px] font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Ban className="w-3.5 h-3.5" />
              Cancel Order
            </button>
          )}
          {!cancelCheck.eligible &&
            order.orderStatus === 'shipped' && (
              <span className="text-brand-charcoal/70">
                Dispatched — normal cancellation is closed.
              </span>
            )}
        </div>

        <div className="flex flex-wrap items-center gap-3 text-brand-purple">
          <Link to="/returns-and-refund-policy" className="underline underline-offset-4">
            Returns Policy
          </Link>
          <Link to="/cancellation-policy" className="underline underline-offset-4">
            Cancellation Policy
          </Link>
          <Link to="/contact-us" className="underline underline-offset-4">
            Contact Support
          </Link>
        </div>
      </div>

      {successMsg && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-[14px] text-xs text-emerald-900 flex items-start gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-700" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Existing Requests & Customer-Visible Status Timeline */}
      {requests.length > 0 && (
        <div className="space-y-2.5 pt-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-purple">
            Your Requests &amp; Updates
          </p>
          {requests.map((req) => {
            const meta = REQUEST_STATUS_META[req.status];
            return (
              <div
                key={req.id}
                className="p-3.5 bg-brand-ivory border border-brand-gold/35 rounded-[16px] space-y-2 text-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="space-y-0.5">
                    <p className="font-semibold text-brand-charcoal">
                      {REQUEST_TYPE_LABELS[req.requestType]}
                      {req.productName ? ` · ${req.productName}` : ''}
                    </p>
                    <p className="text-[11px] text-brand-charcoal/65">
                      Submitted {new Date(req.createdAt).toLocaleDateString('en-IN')} · Reason:{' '}
                      {req.reason}
                    </p>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-full text-[10px] font-semibold uppercase tracking-wider border ${
                      STATUS_BADGE_CLASSES[req.status] ||
                      'bg-brand-stone text-brand-charcoal border-brand-stone'
                    }`}
                  >
                    {meta?.label || req.status}
                  </span>
                </div>

                {meta?.description && (
                  <p className="text-[11px] text-brand-charcoal/75">{meta.description}</p>
                )}

                {req.requestedSize && req.originalSize && (
                  <p className="text-[11px] text-brand-charcoal/85">
                    Requested size change: <strong>{req.originalSize}</strong> →{' '}
                    <strong>{req.requestedSize}</strong>
                  </p>
                )}

                {req.rejectionReason && (
                  <p className="text-[11px] text-red-900 bg-red-50 border border-red-200 rounded-[10px] p-2">
                    <strong>Decision note:</strong> {req.rejectionReason}
                  </p>
                )}

                {req.pickupDetails && (
                  <p className="text-[11px] text-brand-charcoal/85">
                    <strong>Pickup details:</strong> {req.pickupDetails}
                  </p>
                )}

                {(req.refundAmount !== null || req.refundReference) && (
                  <p className="text-[11px] text-emerald-900 bg-emerald-50 border border-emerald-200 rounded-[10px] p-2 tabular-nums">
                    {req.refundAmount !== null && (
                      <span>
                        <strong>Refund amount:</strong> {formatINR(req.refundAmount)}{' '}
                        {req.refundDeduction > 0
                          ? `(after ₹${req.refundDeduction} single cancellation fee) `
                          : ''}
                      </span>
                    )}
                    {req.refundReference && (
                      <span>
                        · <strong>Reference:</strong> {req.refundReference}
                      </span>
                    )}
                  </p>
                )}

                {req.replacementTracking && (
                  <p className="text-[11px] text-brand-charcoal/85">
                    <strong>Replacement shipment:</strong> {req.replacementCourier || 'Our courier partner'} —{' '}
                    <span className="tabular-nums font-medium">{req.replacementTracking}</span>
                  </p>
                )}

                {req.evidenceFiles && req.evidenceFiles.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {req.evidenceFiles.map(
                      (ef, idx) =>
                        ef.signedUrl && (
                          <a
                            key={ef.path}
                            href={ef.signedUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-brand-gold/40 bg-brand-stone text-[11px] text-brand-purple hover:border-brand-purple"
                          >
                            <ExternalLink className="w-3 h-3" />
                            Evidence {idx + 1}
                          </a>
                        )
                    )}
                  </div>
                )}

                {req.events && req.events.length > 0 && (
                  <div className="pt-2 border-t border-brand-stone space-y-1.5">
                    {req.events.map((ev) => (
                      <div
                        key={ev.id}
                        className="flex items-start gap-2 text-[11px] text-brand-charcoal/75"
                      >
                        <Clock className="w-3 h-3 shrink-0 mt-0.5 text-brand-gold" />
                        <div>
                          <span className="font-medium text-brand-charcoal">
                            {REQUEST_STATUS_META[ev.newStatus as keyof typeof REQUEST_STATUS_META]?.label || ev.newStatus}
                          </span>{' '}
                          · {new Date(ev.createdAt).toLocaleString('en-IN')}
                          {ev.note ? ` — ${ev.note}` : ''}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Request Modal */}
      {activeModal && (
        <div
          className="fixed inset-0 z-50 bg-brand-charcoal/60 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-brand-ivory border border-brand-gold/50 rounded-[24px] w-full max-w-lg max-h-[90vh] overflow-y-auto p-5 sm:p-6 space-y-4 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] uppercase tracking-[0.14em] text-brand-purple font-semibold">
                  Order #{order.orderNumber}
                </p>
                <h3 className="font-editorial text-2xl font-medium text-brand-charcoal mt-0.5">
                  {REQUEST_TYPE_LABELS[activeModal.type]}
                </h3>
                {activeModal.item && (
                  <p className="text-xs text-brand-charcoal/75 mt-0.5">
                    {activeModal.item.productName} (Size {activeModal.item.selectedSize})
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Close modal"
                className="w-9 h-9 rounded-full flex items-center justify-center text-brand-charcoal/70 hover:bg-brand-stone cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {formError && (
              <p className="p-3 bg-red-50 border border-red-200 rounded-[14px] text-xs text-red-900">
                {formError}
              </p>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-brand-purple mb-1">
                  Reason *
                </label>
                <select
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full h-11 px-4 bg-brand-stone/50 border border-brand-gold/40 rounded-full text-sm text-brand-charcoal focus:outline-none focus:border-brand-purple"
                >
                  {(activeModal.type === 'cancellation'
                    ? CANCEL_REASONS
                    : activeModal.type === 'return'
                      ? RETURN_REASONS
                      : activeModal.type === 'exchange'
                        ? EXCHANGE_REASONS
                        : DAMAGE_REASONS
                  ).map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              {activeModal.type === 'exchange' && (
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-brand-purple mb-1">
                    Replacement Size *
                  </label>
                  <select
                    value={requestedSize}
                    onChange={(e) => setRequestedSize(e.target.value)}
                    required
                    className="w-full h-11 px-4 bg-brand-stone/50 border border-brand-gold/40 rounded-full text-sm text-brand-charcoal focus:outline-none focus:border-brand-purple"
                  >
                    <option value="">Select replacement size...</option>
                    {replacementSizeOptions.map((sz) => (
                      <option key={sz} value={sz}>
                        {sz}
                      </option>
                    ))}
                  </select>
                  <p className="text-[11px] text-brand-charcoal/70 mt-1">
                    One (1) free size exchange per order, subject to stock availability.
                  </p>
                </div>
              )}

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-brand-purple mb-1">
                  {activeModal.type === 'damaged_incorrect'
                    ? 'Issue Description * (min 10 characters)'
                    : 'Additional Notes (Optional)'}
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required={activeModal.type === 'damaged_incorrect'}
                  placeholder="Share any helpful details for our support team..."
                  className="w-full px-4 py-2.5 bg-brand-stone/50 border border-brand-gold/40 rounded-[16px] text-sm text-brand-charcoal focus:outline-none focus:border-brand-purple"
                />
              </div>

              {(activeModal.type === 'return' ||
                activeModal.type === 'damaged_incorrect') && (
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-brand-purple mb-1.5">
                    {activeModal.type === 'damaged_incorrect'
                      ? 'Upload Photo / Video Evidence (Recommended)'
                      : 'Upload Condition Photos (Optional)'}
                  </label>
                  <label className="flex items-center justify-center gap-2 px-4 py-3 border border-dashed border-brand-gold rounded-[16px] bg-brand-stone/40 text-xs text-brand-purple cursor-pointer hover:bg-brand-stone">
                    <Upload className="w-4 h-4 shrink-0" />
                    <span>
                      {selectedFiles.length > 0
                        ? `${selectedFiles.length} file(s) selected`
                        : 'Select JPG/PNG/WebP (max 5MB) or MP4/WebM/MOV (max 20MB)'}
                    </span>
                    <input
                      type="file"
                      multiple
                      accept="image/jpeg,image/png,image/webp,video/mp4,video/webm,video/quicktime"
                      onChange={handleFilePick}
                      className="hidden"
                    />
                  </label>
                  <p className="text-[10px] text-brand-charcoal/65 mt-1">
                    Uploaded files are stored privately for review by our team only.
                  </p>
                </div>
              )}

              <label className="flex items-start gap-2.5 text-xs text-brand-charcoal/85 leading-relaxed cursor-pointer">
                <input
                  type="checkbox"
                  checked={confirmed}
                  onChange={(e) => setConfirmed(e.target.checked)}
                  className="mt-0.5 accent-brand-purple"
                />
                <span>
                  {activeModal.type === 'cancellation'
                    ? 'I confirm I want to request cancellation of this pre-dispatch order.'
                    : activeModal.type === 'return'
                      ? `I confirm the item is unused, unwashed, unaltered, with original tags, labels, and packaging intact (within ${siteConfig.policies.regularReturnWindowDays} days of delivery).`
                      : activeModal.type === 'exchange'
                        ? 'I understand each order allows one free size exchange subject to stock availability.'
                        : 'I confirm this damaged, defective, or incorrect item report is accurate.'}
                </span>
              </label>

              <div className="flex flex-wrap justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={submitting}
                  className="px-5 py-2.5 rounded-full border border-brand-charcoal/25 text-xs font-semibold text-brand-charcoal hover:bg-brand-stone cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2.5 rounded-full bg-brand-purple text-brand-ivory text-xs font-semibold uppercase tracking-[0.12em] hover:bg-brand-purple-hover disabled:opacity-60 cursor-pointer"
                >
                  {submitting ? 'Submitting...' : 'Submit Request'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
