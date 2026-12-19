import { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Mail,
  RefreshCw,
  ShieldAlert,
} from 'lucide-react';
import { updateAdminContactInquiry } from '@/src/services/orderRequestService';
import { ContactInquiryRecord } from '@/src/types/store';

interface Props {
  accessToken?: string;
  inquiries: ContactInquiryRecord[];
  tablesReady: boolean;
  loading: boolean;
  onRefresh: () => void;
}

export function AdminContactInquiriesTab({
  accessToken,
  inquiries,
  tablesReady,
  loading,
  onRefresh,
}: Props) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [statusDraft, setStatusDraft] = useState<'new' | 'in_progress' | 'resolved'>('new');
  const [notesDraft, setNotesDraft] = useState('');
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const openItem = (item: ContactInquiryRecord) => {
    setSelectedId(item.id);
    setStatusDraft(item.status);
    setNotesDraft(item.adminNotes ?? '');
    setFeedback(null);
    if (!item.isReadByAdmin && accessToken) {
      void updateAdminContactInquiry(accessToken, item.id, { isReadByAdmin: true }).then(() => {
        onRefresh();
      });
    }
  };

  const handleSave = async (id: string) => {
    if (!accessToken) return;
    setSaving(true);
    setFeedback(null);
    const res = await updateAdminContactInquiry(accessToken, id, {
      status: statusDraft,
      adminNotes: notesDraft.trim() || undefined,
      isReadByAdmin: true,
    });
    setSaving(false);
    if (!res.ok) {
      setFeedback({ type: 'err', text: res.error || 'Could not update enquiry.' });
      return;
    }
    setFeedback({ type: 'ok', text: 'Enquiry status updated.' });
    setSelectedId(null);
    onRefresh();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-brand-gold/35 pb-4">
        <div>
          <h1 className="font-editorial text-2xl sm:text-3xl font-medium text-brand-charcoal">
            Contact Enquiries
          </h1>
          <p className="text-xs text-brand-charcoal/70 mt-1">
            Private inbox for enquiries submitted through the Contact Us page.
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
            Run <code>supabase/migrations/20261219_order_requests_and_policies.sql</code> in Supabase SQL Editor to store and manage Contact Us submissions here.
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

      {inquiries.length === 0 ? (
        <div className="p-8 bg-brand-stone/40 border border-brand-gold/25 rounded-[20px] text-center text-xs text-brand-charcoal/70">
          {tablesReady
            ? 'No contact enquiries submitted yet.'
            : 'Contact enquiries will appear here once configured.'}
        </div>
      ) : (
        <div className="space-y-3">
          {inquiries.map((inq) => {
            const expanded = selectedId === inq.id;
            return (
              <div
                key={inq.id}
                className={`p-4 sm:p-5 rounded-[20px] border space-y-3 text-xs ${
                  !inq.isReadByAdmin
                    ? 'bg-brand-gold/15 border-brand-gold'
                    : 'bg-brand-stone/40 border-brand-gold/30'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="space-y-0.5">
                    <p className="font-semibold text-sm text-brand-charcoal flex items-center gap-2">
                      {!inq.isReadByAdmin && (
                        <span className="inline-block w-2 h-2 rounded-full bg-brand-purple" />
                      )}
                      {inq.fullName}
                    </p>
                    <p className="text-brand-charcoal/70 flex flex-wrap items-center gap-2">
                      <a
                        href={`mailto:${inq.email}`}
                        className="inline-flex items-center gap-1 text-brand-purple underline underline-offset-4"
                      >
                        <Mail className="w-3 h-3" />
                        {inq.email}
                      </a>
                      {inq.phone && <span>· {inq.phone}</span>}
                      {inq.orderNumber && <span>· Order #{inq.orderNumber}</span>}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-full bg-brand-ivory border border-brand-gold/40 text-[10px] font-semibold uppercase">
                      {inq.status.replace('_', ' ')}
                    </span>
                    <button
                      type="button"
                      onClick={() => (expanded ? setSelectedId(null) : openItem(inq))}
                      className="px-3.5 py-1.5 rounded-full bg-brand-purple text-brand-ivory text-[11px] font-semibold hover:bg-brand-purple-hover cursor-pointer"
                    >
                      {expanded ? 'Close' : 'Manage'}
                    </button>
                  </div>
                </div>

                <p className="text-brand-charcoal/85 leading-relaxed whitespace-pre-wrap">
                  {inq.message}
                </p>
                <p className="text-[11px] text-brand-charcoal/60">
                  Received {new Date(inq.createdAt).toLocaleString('en-IN')}
                </p>

                {expanded && (
                  <div className="pt-3 border-t border-brand-gold/30 space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-brand-purple mb-1">
                          Status
                        </label>
                        <select
                          value={statusDraft}
                          onChange={(e) =>
                            setStatusDraft(e.target.value as 'new' | 'in_progress' | 'resolved')
                          }
                          className="w-full h-10 px-3 bg-brand-ivory border border-brand-gold/40 rounded-full text-xs"
                        >
                          <option value="new">New</option>
                          <option value="in_progress">In Progress</option>
                          <option value="resolved">Resolved</option>
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-brand-purple mb-1">
                        Internal Notes
                      </label>
                      <textarea
                        rows={2}
                        value={notesDraft}
                        onChange={(e) => setNotesDraft(e.target.value)}
                        className="w-full px-3 py-2 bg-brand-ivory border border-brand-gold/40 rounded-[14px] text-xs"
                      />
                    </div>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => void handleSave(inq.id)}
                      className="px-5 py-2 rounded-full bg-brand-purple text-brand-ivory text-xs font-semibold hover:bg-brand-purple-hover disabled:opacity-60 cursor-pointer"
                    >
                      {saving ? 'Saving...' : 'Save Status'}
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
