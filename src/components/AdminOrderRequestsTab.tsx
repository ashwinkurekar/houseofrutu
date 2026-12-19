import { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  ExternalLink,
  RefreshCw,
  ShieldAlert,
  X,
} from 'lucide-react';
import { formatINR } from '@/src/config/siteConfig';
import { updateAdminOrderRequest } from '@/src/services/orderRequestService';
import {
  OrderRequestRecord,
  OrderRequestStatus,
  OrderRequestType,
} from '@/src/types/store';
import {
  REQUEST_STATUS_META,
  REQUEST_TYPE_LABELS,
} from '@/src/utils/orderPolicyRules';

interface Props {
  accessToken?: string;
  requests: OrderRequestRecord[];
  tablesReady: boolean;
  loading: boolean;
  onRefresh: () => void;
}

type FilterMode = 'all' | 'unread' | OrderRequestType;

const STATUS_OPTIONS: OrderRequestStatus[] = [
  'submitted',
  'under_review',
  'approved',
  'rejected',
  'pickup_scheduled',
  'product_received',
  'inspection_completed',
  'refund_processing',
  'refund_completed',
  'exchange_processing',
  'exchange_completed',
  'cancelled',
];

export function AdminOrderRequestsTab({
  accessToken,
  requests,
  tablesReady,
  loading,
  onRefresh,
}: Props) {
  const [filter, setFilter] = useState<FilterMode>('all');
  const [selected, setSelected] = useState<OrderRequestRecord | null>(null);

  const [statusDraft, setStatusDraft] = useState<OrderRequestStatus>('submitted');
  const [rejectionReason, setRejectionReason] = useState('');
  const [adminNotes, setAdminNotes] = useState('');
  const [pickupDetails, setPickupDetails] = useState('');
  const [inspectionNotes, setInspectionNotes] = useState('');
  const [refundReference, setRefundReference] = useState('');
  const [refundAmount, setRefundAmount] = useState('');
  const [applyRefusedDeduction, setApplyRefusedDeduction] = useState(false);
  const [cancelOrderToo, setCancelOrderToo] = useState(false);
  const [replacementCourier, setReplacementCourier] = useState('');
  const [replacementTracking, setReplacementTracking] = useState('');
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const filtered = useMemo(() => {
    if (filter === 'all') return requests;
    if (filter === 'unread') return requests.filter((r) => !r.isReadByAdmin);
    return requests.filter((r) => r.requestType === filter);
  }, [requests, filter]);

  const openDetail = (req: OrderRequestRecord) => {
    setSelected(req);
    setStatusDraft(req.status);
    setRejectionReason(req.rejectionReason ?? '');
    setAdminNotes(req.adminNotes ?? '');
    setPickupDetails(req.pickupDetails ?? '');
    setInspectionNotes(req.inspectionNotes ?? '');
    setRefundReference(req.refundReference ?? '');
    setRefundAmount(req.refundAmount !== null ? String(req.refundAmount) : '');
    setApplyRefusedDeduction(false);
    setCancelOrderToo(false);
    setReplacementCourier(req.replacementCourier ?? '');
    setReplacementTracking(req.replacementTracking ?? '');
    setFeedback(null);

    if (!req.isReadByAdmin && accessToken) {
      void updateAdminOrderRequest(accessToken, req.id, { isReadByAdmin: true }).then(() => {
        onRefresh();
      });
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected || !accessToken) return;
    setFeedback(null);

    if (statusDraft === 'rejected' && !rejectionReason.trim()) {
      setFeedback({ type: 'err', text: 'Please provide a rejection reason for the customer.' });
      return;
    }
    if (statusDraft === 'refund_completed' && !refundReference.trim()) {
      setFeedback({
        type: 'err',
        text: 'Enter the confirmed refund reference ID before marking Refund Completed.',
      });
      return;
    }

    setSaving(true);
    const result = await updateAdminOrderRequest(accessToken, selected.id, {
      status: statusDraft,
      rejectionReason: rejectionReason.trim() || undefined,
      adminNotes: adminNotes.trim() || undefined,
      pickupDetails: pickupDetails.trim() || undefined,
      inspectionNotes: inspectionNotes.trim() || undefined,
      refundReference: refundReference.trim() || undefined,
      refundAmount: refundAmount.trim() ? Number(refundAmount) : null,
      applyRefusedPrepaidDeduction: applyRefusedDeduction,
      cancelOrderToo,
      replacementCourier: replacementCourier.trim() || undefined,
      replacementTracking: replacementTracking.trim() || undefined,
      isReadByAdmin: true,
    });
    setSaving(false);

    if (!result.ok) {
      setFeedback({ type: 'err', text: result.error || 'Failed to save request updates.' });
      return;
    }

    setFeedback({
      type: 'ok',
      text: `Request updated successfully.${
        result.refundDeduction ? ` Single ₹${result.refundDeduction} refused-prepaid fee recorded.` : ''
      }`,
    });
    setSelected(null);
    onRefresh();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-brand-gold/35 pb-4">
        <div>
          <h1 className="font-editorial text-2xl sm:text-3xl font-medium text-brand-charcoal">
            Order Requests
          </h1>
          <p className="text-xs text-brand-charcoal/70 mt-1">
            Review cancellations, returns, size exchanges, and damaged/incorrect item reports.
          </p>
        </div>
        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-brand-purple text-brand-purple text-xs font-semibold hover:bg-brand-purple hover:text-brand-ivory transition-colors cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {!tablesReady && (
        <div className="p-4 bg-brand-stone border border-brand-gold rounded-[18px] text-xs text-brand-charcoal/85 space-y-1.5">
          <p className="font-semibold text-brand-purple flex items-center gap-1.5">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            Database Migration Pending
          </p>
          <p>
            Run <code>supabase/migrations/20261219_order_requests_and_policies.sql</code> in your Supabase SQL Editor and ensure the server database credentials are configured to enable live order request management.
          </p>
        </div>
      )}

      {feedback && (
        <div
          className={`p-3.5 rounded-[16px] text-xs flex items-center gap-2 border ${
            feedback.type === 'ok'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-red-50 border-red-200 text-red-900'
          }`}
        >
          {feedback.type === 'ok' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            ['all', `All (${requests.length})`],
            ['unread', `Unread (${requests.filter((r) => !r.isReadByAdmin).length})`],
            ['cancellation', 'Cancellation'],
            ['return', 'Return'],
            ['exchange', 'Size Exchange'],
            ['damaged_incorrect', 'Damaged / Incorrect'],
          ] as Array<[FilterMode, string]>
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setFilter(id)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
              filter === id
                ? 'bg-brand-purple text-brand-ivory border-brand-purple'
                : 'bg-brand-stone/60 text-brand-charcoal border-brand-gold/30 hover:border-brand-purple'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="p-8 bg-brand-stone/40 border border-brand-gold/25 rounded-[20px] text-center text-xs text-brand-charcoal/70">
          {tablesReady
            ? 'No order requests match this filter yet.'
            : 'Order requests will appear here once the database migration is applied.'}
        </div>
      ) : (
        <>
          {/* Mobile Cards */}
          <div className="md:hidden space-y-3">
            {filtered.map((req) => (
              <div
                key={req.id}
                onClick={() => openDetail(req)}
                className={`p-4 rounded-[18px] border cursor-pointer space-y-2 text-xs ${
                  !req.isReadByAdmin
                    ? 'bg-brand-gold/15 border-brand-gold'
                    : 'bg-brand-stone/45 border-brand-gold/30'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-brand-charcoal">
                      {!req.isReadByAdmin && (
                        <span className="inline-block w-2 h-2 rounded-full bg-brand-purple mr-1.5" />
                      )}
                      #{req.orderNumber}
                    </p>
                    <p className="text-[11px] text-brand-purple font-medium">
                      {REQUEST_TYPE_LABELS[req.requestType]}
                    </p>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-brand-ivory border border-brand-gold/40 text-[10px] font-semibold uppercase">
                    {REQUEST_STATUS_META[req.status]?.label || req.status}
                  </span>
                </div>
                <p className="text-brand-charcoal/80">
                  {req.customerName || 'Customer'} · {req.reason}
                </p>
                <p className="text-[11px] text-brand-charcoal/60">
                  {new Date(req.createdAt).toLocaleString('en-IN')}
                </p>
              </div>
            ))}
          </div>

          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto border border-brand-gold/35 rounded-[20px]">
            <table className="w-full text-left text-xs">
              <thead className="bg-brand-stone border-b border-brand-gold/30 uppercase tracking-wider text-brand-purple">
                <tr>
                  <th className="py-3 px-4">Order</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Product / Reason</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-stone">
                {filtered.map((req) => (
                  <tr
                    key={req.id}
                    className={!req.isReadByAdmin ? 'bg-brand-gold/10' : 'bg-brand-ivory'}
                  >
                    <td className="py-3 px-4 font-semibold text-brand-charcoal whitespace-nowrap">
                      {!req.isReadByAdmin && (
                        <span className="inline-block w-2 h-2 rounded-full bg-brand-purple mr-1.5" />
                      )}
                      #{req.orderNumber}
                    </td>
                    <td className="py-3 px-4 text-brand-purple font-medium whitespace-nowrap">
                      {REQUEST_TYPE_LABELS[req.requestType]}
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-medium text-brand-charcoal">
                        {req.customerName || 'Customer'}
                      </p>
                      <p className="text-[11px] text-brand-charcoal/65">{req.customerEmail}</p>
                    </td>
                    <td className="py-3 px-4 max-w-[240px]">
                      <p className="truncate font-medium text-brand-charcoal">
                        {req.productName || 'Whole Order'}
                      </p>
                      <p className="truncate text-[11px] text-brand-charcoal/70">{req.reason}</p>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className="px-2.5 py-1 rounded-full bg-brand-stone border border-brand-gold/35 text-[10px] font-semibold uppercase">
                        {REQUEST_STATUS_META[req.status]?.label || req.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap text-brand-charcoal/70">
                      {new Date(req.createdAt).toLocaleDateString('en-IN')}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => openDetail(req)}
                        className="px-3.5 py-1.5 rounded-full bg-brand-purple text-brand-ivory text-[11px] font-semibold hover:bg-brand-purple-hover cursor-pointer"
                      >
                        Review
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* Detail & Action Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 bg-brand-charcoal/60 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-brand-ivory border border-brand-gold/50 rounded-[24px] w-full max-w-2xl max-h-[92vh] overflow-y-auto p-5 sm:p-7 space-y-5 shadow-xl">
            <div className="flex items-start justify-between gap-3 border-b border-brand-stone pb-3">
              <div>
                <p className="text-[11px] uppercase tracking-[0.14em] text-brand-purple font-semibold">
                  {REQUEST_TYPE_LABELS[selected.requestType]} · Order #{selected.orderNumber}
                </p>
                <h2 className="font-editorial text-2xl font-medium text-brand-charcoal mt-0.5">
                  {selected.customerName || 'Customer'}
                </h2>
                <p className="text-xs text-brand-charcoal/70">
                  {selected.customerEmail} {selected.customerPhone ? `· ${selected.customerPhone}` : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-brand-stone cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-brand-stone/50 p-4 rounded-[16px] border border-brand-gold/25">
              <div>
                <span className="text-brand-charcoal/60">Product:</span>{' '}
                <strong>{selected.productName || 'Entire Order'}</strong>
                {selected.isSaleItem && (
                  <span className="ml-2 px-2 py-0.5 rounded-full bg-brand-gold/25 text-brand-purple text-[10px] font-semibold">
                    Sale Item
                  </span>
                )}
              </div>
              {selected.requestedSize && (
                <div>
                  <span className="text-brand-charcoal/60">Size Change:</span>{' '}
                  <strong>
                    {selected.originalSize} → {selected.requestedSize}
                  </strong>
                </div>
              )}
              <div>
                <span className="text-brand-charcoal/60">Reason:</span>{' '}
                <strong>{selected.reason}</strong>
              </div>
              <div>
                <span className="text-brand-charcoal/60">Order Total / Payment:</span>{' '}
                <strong>
                  {selected.orderTotalAmount !== undefined
                    ? formatINR(selected.orderTotalAmount)
                    : '—'}{' '}
                  ({selected.orderPaymentStatus || 'unknown'})
                </strong>
              </div>
              {selected.description && (
                <div className="sm:col-span-2">
                  <span className="text-brand-charcoal/60">Customer Description:</span>
                  <p className="mt-1 text-brand-charcoal/90 leading-relaxed">
                    {selected.description}
                  </p>
                </div>
              )}
            </div>

            {/* Signed Private Evidence Files */}
            {selected.evidenceFiles && selected.evidenceFiles.length > 0 && (
              <div className="space-y-2">
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-brand-purple">
                  Private Customer Evidence (Signed Links)
                </p>
                <div className="flex flex-wrap gap-2">
                  {selected.evidenceFiles.map(
                    (ef, idx) =>
                      ef.signedUrl && (
                        <a
                          key={ef.path}
                          href={ef.signedUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-brand-stone border border-brand-gold/40 text-xs text-brand-purple hover:border-brand-purple"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          Open Evidence {idx + 1}
                        </a>
                      )
                  )}
                </div>
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-brand-purple mb-1">
                    Request Status
                  </label>
                  <select
                    value={statusDraft}
                    onChange={(e) => setStatusDraft(e.target.value as OrderRequestStatus)}
                    className="w-full h-10 px-3 bg-brand-stone/40 border border-brand-gold/40 rounded-full text-xs focus:outline-none focus:border-brand-purple"
                  >
                    {STATUS_OPTIONS.map((st) => (
                      <option key={st} value={st}>
                        {REQUEST_STATUS_META[st].label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-brand-purple mb-1">
                    Refund Amount (INR)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={refundAmount}
                    onChange={(e) => setRefundAmount(e.target.value)}
                    placeholder="e.g. 1499"
                    className="w-full h-10 px-3 bg-brand-stone/40 border border-brand-gold/40 rounded-full text-xs tabular-nums focus:outline-none focus:border-brand-purple"
                  />
                </div>
              </div>

              {statusDraft === 'rejected' && (
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-red-800 mb-1">
                    Rejection Reason (Shown to Customer) *
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                    className="w-full px-3 py-2 bg-red-50/50 border border-red-200 rounded-[14px] text-xs"
                  />
                </div>
              )}

              {/* Refused Prepaid ₹49 Single-Deduction Guard */}
              {selected.requestType === 'cancellation' &&
                selected.orderPaymentStatus === 'paid' && (
                  <div className="p-3 bg-brand-stone border border-brand-gold/40 rounded-[14px] space-y-2">
                    <label className="flex items-start gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={cancelOrderToo}
                        onChange={(e) => setCancelOrderToo(e.target.checked)}
                        className="mt-0.5 accent-brand-purple"
                      />
                      <span>
                        Also mark website order <strong>#{selected.orderNumber}</strong> as{' '}
                        <strong>cancelled</strong>
                      </span>
                    </label>
                    <label className="flex items-start gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        disabled={Boolean(selected.orderRefusedDeductionApplied)}
                        checked={applyRefusedDeduction}
                        onChange={(e) => setApplyRefusedDeduction(e.target.checked)}
                        className="mt-0.5 accent-brand-purple"
                      />
                      <span>
                        {selected.orderRefusedDeductionApplied
                          ? 'Single ₹49 refused-prepaid fee has ALREADY been deducted on this order (cannot double-deduct).'
                          : 'Apply single total ₹49 refused/undelivered prepaid cancellation fee (shipping will NOT be deducted separately).'}
                      </span>
                    </label>
                  </div>
                )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-brand-purple mb-1">
                    Pickup Details (Customer Visible)
                  </label>
                  <input
                    type="text"
                    value={pickupDetails}
                    onChange={(e) => setPickupDetails(e.target.value)}
                    placeholder="Courier pickup date / note"
                    className="w-full h-10 px-3 bg-brand-stone/40 border border-brand-gold/40 rounded-full text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-brand-purple mb-1">
                    Refund Reference ID {statusDraft === 'refund_completed' ? '*' : ''}
                  </label>
                  <input
                    type="text"
                    value={refundReference}
                    onChange={(e) => setRefundReference(e.target.value)}
                    required={statusDraft === 'refund_completed'}
                    placeholder="Bank / UPI / Gateway reference"
                    className="w-full h-10 px-3 bg-brand-stone/40 border border-brand-gold/40 rounded-full text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-brand-purple mb-1">
                    Replacement Courier
                  </label>
                  <input
                    type="text"
                    value={replacementCourier}
                    onChange={(e) => setReplacementCourier(e.target.value)}
                    placeholder="Our courier partner"
                    className="w-full h-10 px-3 bg-brand-stone/40 border border-brand-gold/40 rounded-full text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-brand-purple mb-1">
                    Replacement Tracking #
                  </label>
                  <input
                    type="text"
                    value={replacementTracking}
                    onChange={(e) => setReplacementTracking(e.target.value)}
                    placeholder="Tracking number"
                    className="w-full h-10 px-3 bg-brand-stone/40 border border-brand-gold/40 rounded-full text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-brand-purple mb-1">
                  Inspection Notes (Customer Visible)
                </label>
                <textarea
                  rows={2}
                  value={inspectionNotes}
                  onChange={(e) => setInspectionNotes(e.target.value)}
                  className="w-full px-3 py-2 bg-brand-stone/40 border border-brand-gold/40 rounded-[14px] text-xs"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-brand-charcoal/70 mb-1">
                  Internal Admin Notes (Private — Never Shown to Customer)
                </label>
                <textarea
                  rows={2}
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  className="w-full px-3 py-2 bg-brand-ivory border border-brand-charcoal/25 rounded-[14px] text-xs"
                />
              </div>

              {feedback && feedback.type === 'err' && (
                <p className="text-red-800 bg-red-50 border border-red-200 rounded-[12px] p-2.5">
                  {feedback.text}
                </p>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="px-4 py-2 rounded-full border border-brand-charcoal/25 text-xs font-semibold cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2 rounded-full bg-brand-purple text-brand-ivory text-xs font-semibold uppercase tracking-[0.1em] hover:bg-brand-purple-hover disabled:opacity-60 cursor-pointer"
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>

            {/* Audit Trail */}
            {selected.events && selected.events.length > 0 && (
              <div className="pt-4 border-t border-brand-stone space-y-2">
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-brand-purple">
                  Audit Trail
                </p>
                {selected.events.map((ev) => (
                  <div
                    key={ev.id}
                    className="flex items-start gap-2 text-[11px] text-brand-charcoal/80"
                  >
                    <Clock className="w-3.5 h-3.5 shrink-0 mt-0.5 text-brand-gold" />
                    <div>
                      <strong>{REQUEST_STATUS_META[ev.newStatus as OrderRequestStatus]?.label || ev.newStatus}</strong> ·{' '}
                      {ev.actorRole} · {new Date(ev.createdAt).toLocaleString('en-IN')}
                      {!ev.customerVisible && (
                        <span className="ml-1.5 text-[10px] text-brand-purple">(Internal)</span>
                      )}
                      {ev.note && <p className="text-brand-charcoal/70">{ev.note}</p>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
