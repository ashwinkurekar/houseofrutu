import { CheckCircle2, ArrowRight, MessageCircle } from 'lucide-react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { PageMeta } from '@/src/components/PageMeta';
import { formatINR, siteConfig } from '@/src/config/siteConfig';
import { buildSupportWhatsAppUrl } from '@/src/services/whatsappService';

export function OrderConfirmationPage() {
  const { orderNumber } = useParams<{ orderNumber: string }>();
  const location = useLocation();
  const state = (location.state as {
    orderNumber?: string;
    paymentId?: string;
    totalAmount?: number;
  } | null) ?? null;

  return (
    <div className="bg-brand-ivory py-12 sm:py-24 px-4">
      <PageMeta title={`Order Confirmed — ${siteConfig.brandName}`} />
      <div className="max-w-xl mx-auto p-6 sm:p-12 bg-brand-stone border border-brand-gold/50 rounded-[28px] text-center space-y-5">
        <div className="w-14 h-14 mx-auto bg-brand-purple text-brand-ivory border border-brand-gold rounded-full flex items-center justify-center">
          <CheckCircle2 className="w-7 h-7 text-brand-gold" />
        </div>
        <p className="text-[11px] uppercase tracking-[0.2em] text-[#3C6E47] font-semibold">
          Payment Verified · Order Confirmed
        </p>
        <h1 className="font-editorial text-3xl sm:text-4xl font-medium text-brand-charcoal">
          Thank You for Your Order
        </h1>
        <p className="text-sm text-brand-charcoal/80">
          Your payment has been verified and your order is recorded in your {siteConfig.brandName} account.
        </p>

        <div className="p-4 sm:p-5 bg-brand-ivory border border-brand-gold/40 rounded-[18px] text-left text-xs space-y-2.5 tabular-nums">
          <div className="flex flex-wrap justify-between gap-x-4 gap-y-1">
            <span className="text-brand-charcoal/70">Order Number</span>
            <span className="font-semibold text-brand-charcoal break-all">
              {state?.orderNumber || orderNumber}
            </span>
          </div>
          {state?.paymentId && (
            <div className="flex flex-wrap justify-between gap-x-4 gap-y-1">
              <span className="text-brand-charcoal/70">Razorpay Payment ID</span>
              <span className="font-medium text-brand-charcoal break-all">{state.paymentId}</span>
            </div>
          )}
          {typeof state?.totalAmount === 'number' && (
            <div className="flex flex-wrap justify-between gap-x-4 gap-y-1">
              <span className="text-brand-charcoal/70">Amount Paid</span>
              <span className="font-semibold text-brand-charcoal">
                {formatINR(state.totalAmount)}
              </span>
            </div>
          )}
        </div>

        {/* Branded Thank-You Card Presentation */}
        <div className="p-4 sm:p-5 bg-brand-ivory border border-brand-gold rounded-[18px] text-center space-y-1.5">
          <p className="text-[10px] uppercase tracking-[0.18em] text-brand-purple font-semibold">
            {siteConfig.brandName} · {siteConfig.tagline}
          </p>
          <p className="font-editorial text-lg text-brand-charcoal">
            With Warm Thanks from Our Atelier
          </p>
          <p className="text-xs text-brand-charcoal/75 leading-relaxed">
            {siteConfig.packaging.shipperAndNote}
          </p>
        </div>

        <div className="pt-3 flex flex-col sm:flex-row flex-wrap justify-center gap-3">
          <Link
            to="/account"
            className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-brand-purple text-brand-ivory text-xs font-semibold uppercase tracking-[0.14em] rounded-full hover:bg-brand-purple-hover transition-colors"
          >
            <span>View Order History</span>
            <ArrowRight className="w-4 h-4 shrink-0 text-brand-gold" />
          </Link>
          <Link
            to="/shop"
            className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center px-6 py-3.5 border border-brand-purple text-brand-purple text-xs font-semibold uppercase tracking-[0.14em] rounded-full bg-brand-ivory hover:bg-brand-purple hover:text-brand-ivory transition-colors"
          >
            Continue Shopping
          </Link>
        </div>

        <div className="pt-4 border-t border-brand-charcoal/15 text-xs text-brand-charcoal/70">
          <a
            href={buildSupportWhatsAppUrl(
              `Hello HOUSE OF RUTU support, I have a question about order ${
                state?.orderNumber || orderNumber
              }.`
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-brand-purple underline underline-offset-4"
          >
            <MessageCircle className="w-3.5 h-3.5 text-brand-gold" />
            <span>Questions? Chat with Support on WhatsApp</span>
          </a>
        </div>
      </div>
    </div>
  );
}
