import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import {
  calculateRefusedPrepaidRefund,
  calculateShippingAndFees,
  isDamageReportEligible,
  isItemReturnEligible,
  isOrderCancellationEligible,
  isOrderExchangeEligible,
  POLICY_CONSTANTS,
  type OrderRequestStatus,
  type OrderRequestType,
} from './src/utils/orderPolicyRules.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT || 3000);
const FREE_SHIPPING_THRESHOLD = POLICY_CONSTANTS.freeShippingThreshold;
const STANDARD_SHIPPING_FEE = POLICY_CONSTANTS.standardShippingFee;

const ALLOWED_EVIDENCE_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'video/mp4',
  'video/webm',
  'video/quicktime',
]);
const ALLOWED_EVIDENCE_EXTS = new Set(['jpg', 'jpeg', 'png', 'webp', 'mp4', 'webm', 'mov']);
const ALLOWED_REQUEST_TYPES = new Set<OrderRequestType>([
  'cancellation',
  'return',
  'exchange',
  'damaged_incorrect',
]);
const ALLOWED_REQUEST_STATUSES = new Set<OrderRequestStatus>([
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
]);

// Simple in-memory per-IP rate limiter for public contact form spam protection
const contactRateLimit = new Map<string, number[]>();
const CONTACT_RATE_WINDOW_MS = 15 * 60 * 1000;
const CONTACT_RATE_MAX = 5;

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const prev = (contactRateLimit.get(ip) ?? []).filter(
    (t) => now - t < CONTACT_RATE_WINDOW_MS
  );
  if (prev.length >= CONTACT_RATE_MAX) {
    contactRateLimit.set(ip, prev);
    return true;
  }
  prev.push(now);
  contactRateLimit.set(ip, prev);
  return false;
}

async function verifyAuthenticatedUser(
  req: express.Request,
  supabaseAdmin: SupabaseClient
) {
  const authHeader = req.headers.authorization ?? '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!token) return { user: null, error: 'Authentication required.' };
  const {
    data: { user },
    error,
  } = await supabaseAdmin.auth.getUser(token);
  if (error || !user) return { user: null, error: 'Invalid or expired session.' };
  return { user, error: null };
}

async function verifyAdminUser(
  req: express.Request,
  supabaseAdmin: SupabaseClient
) {
  const auth = await verifyAuthenticatedUser(req, supabaseAdmin);
  if (!auth.user) return { user: null, status: 401, error: auth.error || 'Unauthorized.' };

  const { data: roleRow, error: roleErr } = await supabaseAdmin
    .from('admin_roles')
    .select('role')
    .eq('user_id', auth.user.id)
    .maybeSingle();

  if (roleErr || !roleRow) {
    return { user: null, status: 403, error: 'Administrator access required.' };
  }
  return { user: auth.user, status: 200, error: null };
}

function sanitizeEvidencePaths(raw: unknown, userId: string): string[] {
  if (!Array.isArray(raw)) return [];
  const safe: string[] = [];
  for (const item of raw.slice(0, 6)) {
    const p = String(item ?? '').trim();
    if (!p || p.includes('..') || p.includes('\\') || p.startsWith('/')) continue;
    if (!p.startsWith(`${userId}/`)) continue;
    const ext = p.split('.').pop()?.toLowerCase() ?? '';
    if (!ALLOWED_EVIDENCE_EXTS.has(ext)) continue;
    if (!safe.includes(p)) safe.push(p);
  }
  return safe;
}

async function signEvidencePaths(
  supabaseAdmin: SupabaseClient,
  paths: string[]
): Promise<Array<{ path: string; signedUrl: string | null }>> {
  if (!paths.length) return [];
  const results = await Promise.all(
    paths.map(async (filePath) => {
      try {
        const { data } = await supabaseAdmin.storage
          .from('order-evidence')
          .createSignedUrl(filePath, 900);
        return { path: filePath, signedUrl: data?.signedUrl ?? null };
      } catch {
        return { path: filePath, signedUrl: null };
      }
    })
  );
  return results;
}

function stripAdminFieldsForCustomer(row: Record<string, unknown>) {
  return {
    id: String(row.id),
    orderId: String(row.order_id),
    orderNumber: String(row.order_number),
    orderItemId: (row.order_item_id as string | null) ?? null,
    userId: String(row.user_id),
    requestType: String(row.request_type) as OrderRequestType,
    reason: String(row.reason ?? ''),
    description: String(row.description ?? ''),
    productName: (row.product_name as string | null) ?? null,
    originalSize: (row.original_size as string | null) ?? null,
    requestedSize: (row.requested_size as string | null) ?? null,
    isSaleItem: Boolean(row.is_sale_item),
    evidencePaths: Array.isArray(row.evidence_paths)
      ? row.evidence_paths.map((p) => String(p))
      : [],
    status: String(row.status) as OrderRequestStatus,
    rejectionReason: (row.rejection_reason as string | null) ?? null,
    pickupDetails: (row.pickup_details as string | null) ?? null,
    inspectionNotes: (row.inspection_notes as string | null) ?? null,
    refundReference: (row.refund_reference as string | null) ?? null,
    refundAmount:
      row.refund_amount !== null && row.refund_amount !== undefined
        ? Number(row.refund_amount)
        : null,
    refundDeduction: Number(row.refund_deduction ?? 0),
    replacementCourier: (row.replacement_courier as string | null) ?? null,
    replacementTracking: (row.replacement_tracking as string | null) ?? null,
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

function getServerSupabaseAdmin(): SupabaseClient | null {
  const url = process.env.VITE_SUPABASE_URL?.trim();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !serviceRoleKey) return null;
  return createClient(url, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function getRazorpayConfig() {
  const keyId = process.env.RAZORPAY_KEY_ID?.trim() ?? '';
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim() ?? '';
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET?.trim() ?? '';
  return {
    keyId,
    keySecret,
    webhookSecret,
    isConfigured: Boolean(keyId && keySecret),
  };
}

function safeTimingEqualHex(a: string, b: string): boolean {
  if (!a || !b || a.length !== b.length) return false;
  try {
    return crypto.timingSafeEqual(Buffer.from(a, 'utf8'), Buffer.from(b, 'utf8'));
  } catch {
    return false;
  }
}

async function markOrderPaymentCaptured(
  supabaseAdmin: SupabaseClient,
  params: {
    razorpayOrderId: string;
    razorpayPaymentId: string;
    razorpaySignature?: string;
    method?: string | null;
  }
) {
  const { data: paymentRow, error: payErr } = await supabaseAdmin
    .from('payments')
    .select('id, order_id, user_id, status')
    .eq('razorpay_order_id', params.razorpayOrderId)
    .maybeSingle();

  if (payErr || !paymentRow) {
    throw new Error('Payment record not found for Razorpay order.');
  }

  // Idempotency guard: do not re-process already captured payments
  if (paymentRow.status === 'captured') {
    const { data: existingOrder } = await supabaseAdmin
      .from('orders')
      .select('id, order_number, order_status, payment_status')
      .eq('id', paymentRow.order_id)
      .single();
    return { alreadyProcessed: true, order: existingOrder };
  }

  const nowIso = new Date().toISOString();

  const { error: updatePayErr } = await supabaseAdmin
    .from('payments')
    .update({
      razorpay_payment_id: params.razorpayPaymentId,
      razorpay_signature: params.razorpaySignature ?? null,
      method: params.method ?? null,
      status: 'captured',
      verified_at: nowIso,
      updated_at: nowIso,
    })
    .eq('id', paymentRow.id)
    .neq('status', 'captured');

  if (updatePayErr) {
    throw new Error('Failed to update payment status.');
  }

  const { data: updatedOrder, error: updateOrdErr } = await supabaseAdmin
    .from('orders')
    .update({
      payment_status: 'paid',
      order_status: 'confirmed',
      updated_at: nowIso,
    })
    .eq('id', paymentRow.order_id)
    .select('id, order_number, order_status, payment_status, total_amount')
    .single();

  if (updateOrdErr) {
    throw new Error('Failed to confirm order after payment capture.');
  }

  // Decrement stock based on order items
  const { data: orderItems } = await supabaseAdmin
    .from('order_items')
    .select('product_id, quantity')
    .eq('order_id', paymentRow.order_id);

  if (orderItems) {
    for (const item of orderItems) {
      if (!item.product_id) continue;
      const { data: prod } = await supabaseAdmin
        .from('products')
        .select('stock_count')
        .eq('id', item.product_id)
        .maybeSingle();

      if (prod && typeof prod.stock_count === 'number') {
        const nextStock = Math.max(0, prod.stock_count - item.quantity);
        const nextStatus =
          nextStock === 0 ? 'Out of Stock' : nextStock <= 8 ? 'Low Stock' : 'In Stock';
        await supabaseAdmin
          .from('products')
          .update({ stock_count: nextStock, stock_status: nextStatus })
          .eq('id', item.product_id);
      }
    }
  }

  // Clear customer's persisted cart after confirmed payment
  await supabaseAdmin.from('cart_items').delete().eq('user_id', paymentRow.user_id);

  return { alreadyProcessed: false, order: updatedOrder };
}

async function startServer() {
  const app = express();

  // Razorpay Webhook MUST read raw JSON bytes before express.json()
  app.post(
    '/api/webhooks/razorpay',
    express.raw({ type: 'application/json' }),
    async (req, res) => {
      try {
        const { webhookSecret } = getRazorpayConfig();
        const supabaseAdmin = getServerSupabaseAdmin();

        if (!webhookSecret || !supabaseAdmin) {
          return res.status(503).json({ error: 'Webhook verification is not configured yet.' });
        }

        const signature = String(req.headers['x-razorpay-signature'] ?? '');
        const rawBody = Buffer.isBuffer(req.body) ? req.body.toString('utf8') : '';
        const expectedSignature = crypto
          .createHmac('sha256', webhookSecret)
          .update(rawBody)
          .digest('hex');

        if (!safeTimingEqualHex(signature, expectedSignature)) {
          return res.status(400).json({ error: 'Invalid webhook signature.' });
        }

        const event = JSON.parse(rawBody);
        const eventType = event?.event as string | undefined;
        const paymentEntity = event?.payload?.payment?.entity;

        if (!paymentEntity?.order_id) {
          return res.status(200).json({ received: true });
        }

        if (eventType === 'payment.captured') {
          await markOrderPaymentCaptured(supabaseAdmin, {
            razorpayOrderId: paymentEntity.order_id,
            razorpayPaymentId: paymentEntity.id,
            method: paymentEntity.method ?? null,
          });
        } else if (eventType === 'payment.failed') {
          const nowIso = new Date().toISOString();
          const { data: payRow } = await supabaseAdmin
            .from('payments')
            .select('id, order_id, status')
            .eq('razorpay_order_id', paymentEntity.order_id)
            .maybeSingle();

          if (payRow && payRow.status !== 'captured') {
            await supabaseAdmin
              .from('payments')
              .update({
                razorpay_payment_id: paymentEntity.id ?? null,
                status: 'failed',
                failure_reason:
                  paymentEntity.error_description || 'Payment failed at gateway.',
                updated_at: nowIso,
              })
              .eq('id', payRow.id);

            await supabaseAdmin
              .from('orders')
              .update({ payment_status: 'failed', updated_at: nowIso })
              .eq('id', payRow.order_id);
          }
        }

        return res.status(200).json({ received: true });
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Webhook processing failed.';
        return res.status(500).json({ error: message });
      }
    }
  );

  app.use(express.json({ limit: '1mb' }));

function getPublicClientConfig() {
  return {
    VITE_SUPABASE_URL: process.env.VITE_SUPABASE_URL?.trim() ?? '',
    VITE_SUPABASE_ANON_KEY: process.env.VITE_SUPABASE_ANON_KEY?.trim() ?? '',
  };
}

function serializePublicConfigScript(): string {
  const safeJson = JSON.stringify(getPublicClientConfig())
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
  return `<script>window.__PUBLIC_CONFIG__=${safeJson};</script>`;
}

function injectPublicConfigIntoHtml(html: string): string {
  const scriptTag = serializePublicConfigScript();
  if (html.includes('</head>')) {
    return html.replace('</head>', `${scriptTag}</head>`);
  }
  return `${scriptTag}${html}`;
}

  // Safe public client configuration endpoint (returns browser-safe Supabase URL & anon/publishable key only)
  app.get('/api/public-config', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    return res.json(getPublicClientConfig());
  });

  // Safe configuration check endpoint (returns booleans only, never exposes secrets)
  app.get('/api/checkout/status', (_req, res) => {
    const rzp = getRazorpayConfig();
    const hasServerSupabase = Boolean(getServerSupabaseAdmin());
    return res.json({
      razorpayConfigured: rzp.isConfigured,
      serverSupabaseConfigured: hasServerSupabase,
      codCheckoutEnabled: false,
      ready: rzp.isConfigured && hasServerSupabase,
    });
  });

  // Public Contact Form submission (validated, rate-limited, honeypot-protected, stored privately)
  app.post('/api/contact', async (req, res) => {
    try {
      const { fullName, email, phone, orderNumber, message, website } = req.body as {
        fullName?: string;
        email?: string;
        phone?: string;
        orderNumber?: string;
        message?: string;
        website?: string; // honeypot
      };

      // Silent discard for automated bot submissions
      if (website && String(website).trim().length > 0) {
        return res.status(200).json({ submitted: true });
      }

      const clientIp =
        String(req.headers['x-forwarded-for'] ?? '').split(',')[0].trim() ||
        req.socket.remoteAddress ||
        'unknown';
      if (isRateLimited(clientIp)) {
        return res.status(429).json({
          error: 'Too many enquiries submitted recently. Please try again in 15 minutes.',
        });
      }

      const cleanName = String(fullName ?? '').trim();
      const cleanEmail = String(email ?? '').trim().toLowerCase();
      const cleanPhone = String(phone ?? '').trim();
      const cleanOrderNumber = String(orderNumber ?? '').trim();
      const cleanMessage = String(message ?? '').trim();

      if (!cleanName || cleanName.length < 2 || cleanName.length > 120) {
        return res.status(400).json({ error: 'Please enter a valid full name.' });
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail) || cleanEmail.length > 160) {
        return res.status(400).json({ error: 'Please enter a valid email address.' });
      }
      if (cleanPhone && cleanPhone.length > 25) {
        return res.status(400).json({ error: 'Please enter a valid phone number.' });
      }
      if (cleanOrderNumber && cleanOrderNumber.length > 40) {
        return res.status(400).json({ error: 'Order number appears too long.' });
      }
      if (cleanMessage.length < 10 || cleanMessage.length > 3000) {
        return res.status(400).json({
          error: 'Please enter a message between 10 and 3000 characters.',
        });
      }

      const supabaseAdmin = getServerSupabaseAdmin();
      if (!supabaseAdmin) {
        return res.status(503).json({
          code: 'CONTACT_STORAGE_UNAVAILABLE',
          error:
            'Our online enquiry form storage is not connected yet. Your message has not been submitted or emailed. Please reach us directly at hello@houseofrutu.in or WhatsApp +91 7028532178.',
        });
      }

      const { error: insertErr } = await supabaseAdmin
        .from('contact_inquiries')
        .insert({
          full_name: cleanName,
          email: cleanEmail,
          phone: cleanPhone,
          order_number: cleanOrderNumber,
          message: cleanMessage,
          status: 'new',
          is_read_by_admin: false,
        });

      if (insertErr) {
        if (insertErr.code === '42P01' || insertErr.code === 'PGRST205') {
          return res.status(503).json({
            code: 'CONTACT_TABLE_MISSING',
            error:
              'Enquiry storage is not initialized yet. Your message was not saved or emailed. Please email hello@houseofrutu.in or message WhatsApp +91 7028532178.',
          });
        }
        return res.status(500).json({
          error: 'Unable to save your enquiry right now. Please try again later.',
        });
      }

      return res.status(201).json({
        submitted: true,
        message:
          'Your enquiry has been saved securely for our support team. We respond within 2 working days (grievance complaints acknowledged within 48 hours). No automatic email copy has been dispatched.',
      });
    } catch {
      return res.status(500).json({
        error: 'Unexpected error while submitting your enquiry. Please try again.',
      });
    }
  });

  // Server-side order creation + Razorpay order generation
  app.post('/api/checkout/create-order', async (req, res) => {
    try {
      const supabaseAdmin = getServerSupabaseAdmin();
      const rzp = getRazorpayConfig();

      if (!supabaseAdmin || !rzp.isConfigured) {
        const missing: string[] = [];
        if (!process.env.VITE_SUPABASE_URL) missing.push('VITE_SUPABASE_URL');
        if (!process.env.SUPABASE_SERVICE_ROLE_KEY) missing.push('SUPABASE_SERVICE_ROLE_KEY');
        if (!rzp.keyId) missing.push('RAZORPAY_KEY_ID');
        if (!rzp.keySecret) missing.push('RAZORPAY_KEY_SECRET');

        return res.status(503).json({
          code: 'GATEWAY_NOT_CONFIGURED',
          missing,
          message:
            'Online payment gateway is prepared but awaiting server secrets (Razorpay API keys and Supabase service_role key) and database tables.',
        });
      }

      const authHeader = req.headers.authorization ?? '';
      const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
      if (!token) {
        return res.status(401).json({ error: 'Authentication required to place an order.' });
      }

      const {
        data: { user },
        error: userErr,
      } = await supabaseAdmin.auth.getUser(token);
      if (userErr || !user) {
        return res.status(401).json({ error: 'Invalid or expired customer session.' });
      }

      const { shipping, items } = req.body as {
        shipping?: {
          recipientName?: string;
          phone?: string;
          addressLine?: string;
          city?: string;
          state?: string;
          pinCode?: string;
          notes?: string;
        };
        items?: Array<{
          productId: string;
          selectedSize: string;
          selectedColorName: string;
          quantity: number;
        }>;
      };

      if (
        !shipping?.recipientName?.trim() ||
        !shipping?.phone?.trim() ||
        !shipping?.addressLine?.trim() ||
        !shipping?.city?.trim() ||
        !shipping?.state?.trim() ||
        !/^\d{6}$/.test(String(shipping?.pinCode ?? '').trim())
      ) {
        return res.status(400).json({ error: 'Complete valid delivery address details are required.' });
      }

      if (!Array.isArray(items) || items.length === 0) {
        return res.status(400).json({ error: 'Shopping cart is empty.' });
      }

      // Fetch authoritative prices & stock from Supabase `products` table (never trust client prices)
      const productIds = [...new Set(items.map((i) => i.productId))];
      const { data: dbProducts, error: prodErr } = await supabaseAdmin
        .from('products')
        .select('id, sku, name, price, original_price, discount_percent, stock_count, is_active')
        .in('id', productIds);

      if (prodErr || !dbProducts || dbProducts.length === 0) {
        return res.status(400).json({ error: 'Unable to validate product pricing from database.' });
      }

      const productMap = new Map(dbProducts.map((p) => [p.id, p]));
      let subtotal = 0;
      const verifiedLines: Array<{
        product_id: string;
        product_name: string;
        sku: string;
        selected_size: string;
        selected_color_name: string;
        unit_price: number;
        quantity: number;
        line_total: number;
        is_sale_item: boolean;
      }> = [];

      for (const reqItem of items) {
        const prod = productMap.get(reqItem.productId);
        const qty = Math.max(1, Math.min(20, Number(reqItem.quantity) || 1));
        if (!prod || !prod.is_active) {
          return res.status(400).json({ error: 'One or more products in your bag are unavailable.' });
        }
        if (prod.stock_count < qty) {
          return res.status(409).json({
            error: `Insufficient stock for ${prod.name}. Only ${prod.stock_count} remaining.`,
          });
        }
        const origPrice = Number(prod.original_price ?? 0);
        const discPct = Number(prod.discount_percent ?? 0);
        const isSaleItem = (origPrice > Number(prod.price) && origPrice > 0) || discPct > 0;
        const lineTotal = prod.price * qty;
        subtotal += lineTotal;
        verifiedLines.push({
          product_id: prod.id,
          product_name: prod.name,
          sku: prod.sku,
          selected_size: reqItem.selectedSize,
          selected_color_name: reqItem.selectedColorName,
          unit_price: prod.price,
          quantity: qty,
          line_total: lineTotal,
          is_sale_item: isSaleItem,
        });
      }

      const feeBreakdown = calculateShippingAndFees(subtotal, 'prepaid');
      const shippingFee = feeBreakdown.shippingFee;
      const totalAmount = feeBreakdown.totalAmount;
      const amountPaise = totalAmount * 100;
      const orderNumber = `HR-${new Date().getFullYear()}-${crypto
        .randomInt(100000, 999999)}`;

      // Create Razorpay Order via Razorpay Orders REST API
      const authBasic = Buffer.from(`${rzp.keyId}:${rzp.keySecret}`).toString('base64');
      const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
        method: 'POST',
        headers: {
          Authorization: `Basic ${authBasic}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: amountPaise,
          currency: 'INR',
          receipt: orderNumber,
          notes: {
            customer_id: user.id,
            order_number: orderNumber,
          },
        }),
      });

      const rzpOrder = (await rzpRes.json()) as { id?: string; error?: { description?: string } };
      if (!rzpRes.ok || !rzpOrder.id) {
        return res.status(502).json({
          error: rzpOrder.error?.description || 'Failed to create Razorpay order.',
        });
      }

      const { data: createdOrder, error: orderErr } = await supabaseAdmin
        .from('orders')
        .insert({
          order_number: orderNumber,
          user_id: user.id,
          shipping_name: shipping.recipientName.trim(),
          shipping_phone: shipping.phone.trim(),
          shipping_address: shipping.addressLine.trim(),
          shipping_city: shipping.city.trim(),
          shipping_state: shipping.state.trim(),
          shipping_pin_code: String(shipping.pinCode ?? '').trim(),
          notes: shipping.notes?.trim() || '',
          subtotal,
          shipping_fee: shippingFee,
          total_amount: totalAmount,
          order_status: 'pending_payment',
          payment_status: 'pending',
        })
        .select('id, order_number')
        .single();

      if (orderErr || !createdOrder) {
        return res.status(500).json({ error: 'Failed to create pending order record.' });
      }

      const { error: itemsErr } = await supabaseAdmin.from('order_items').insert(
        verifiedLines.map((line) => ({
          order_id: createdOrder.id,
          ...line,
        }))
      );

      if (
        itemsErr &&
        (itemsErr.code === '42703' || itemsErr.message?.toLowerCase().includes('is_sale_item'))
      ) {
        await supabaseAdmin.from('order_items').insert(
          verifiedLines.map(({ is_sale_item: _omit, ...rest }) => ({
            order_id: createdOrder.id,
            ...rest,
          }))
        );
      }

      await supabaseAdmin.from('payments').insert({
        order_id: createdOrder.id,
        user_id: user.id,
        provider: 'razorpay',
        razorpay_order_id: rzpOrder.id,
        amount_paise: amountPaise,
        currency: 'INR',
        status: 'created',
      });

      return res.json({
        orderId: createdOrder.id,
        orderNumber: createdOrder.order_number,
        razorpayOrderId: rzpOrder.id,
        razorpayKeyId: rzp.keyId,
        amountPaise,
        currency: 'INR',
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Checkout initialization failed.';
      return res.status(500).json({ error: message });
    }
  });

  // Server-side Razorpay signature verification
  app.post('/api/checkout/verify-payment', async (req, res) => {
    try {
      const supabaseAdmin = getServerSupabaseAdmin();
      const rzp = getRazorpayConfig();

      if (!supabaseAdmin || !rzp.isConfigured) {
        return res.status(503).json({ error: 'Payment verification is not configured.' });
      }

      const authHeader = req.headers.authorization ?? '';
      const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
      if (!token) {
        return res.status(401).json({ error: 'Authentication required.' });
      }

      const {
        data: { user },
        error: userErr,
      } = await supabaseAdmin.auth.getUser(token);
      if (userErr || !user) {
        return res.status(401).json({ error: 'Invalid session.' });
      }

      const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body as {
        razorpay_order_id?: string;
        razorpay_payment_id?: string;
        razorpay_signature?: string;
      };

      if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
        return res.status(400).json({ error: 'Missing Razorpay verification fields.' });
      }

      const expectedSignature = crypto
        .createHmac('sha256', rzp.keySecret)
        .update(`${razorpay_order_id}|${razorpay_payment_id}`)
        .digest('hex');

      if (!safeTimingEqualHex(razorpay_signature, expectedSignature)) {
        return res.status(400).json({ error: 'Payment signature verification failed.' });
      }

      const { data: payOwner } = await supabaseAdmin
        .from('payments')
        .select('user_id')
        .eq('razorpay_order_id', razorpay_order_id)
        .maybeSingle();

      if (!payOwner || payOwner.user_id !== user.id) {
        return res.status(403).json({ error: 'Order ownership mismatch.' });
      }

      const result = await markOrderPaymentCaptured(supabaseAdmin, {
        razorpayOrderId: razorpay_order_id,
        razorpayPaymentId: razorpay_payment_id,
        razorpaySignature: razorpay_signature,
      });

      return res.json({
        verified: true,
        alreadyProcessed: result.alreadyProcessed,
        orderNumber: result.order?.order_number,
        order: result.order,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Payment verification error.';
      return res.status(500).json({ error: message });
    }
  });

  // ── CUSTOMER ORDER REQUESTS (Protected: Authenticated Order Owner Only) ──

  app.post('/api/order-requests/evidence-url', async (req, res) => {
    try {
      const supabaseAdmin = getServerSupabaseAdmin();
      if (!supabaseAdmin) {
        return res.status(503).json({ error: 'Evidence storage is not configured yet.' });
      }
      const auth = await verifyAuthenticatedUser(req, supabaseAdmin);
      if (!auth.user) {
        return res.status(401).json({ error: auth.error || 'Authentication required.' });
      }

      const { orderId, fileName, contentType, fileSize } = req.body as {
        orderId?: string;
        fileName?: string;
        contentType?: string;
        fileSize?: number;
      };

      const cleanOrderId = String(orderId ?? '').trim();
      const cleanMime = String(contentType ?? '').trim().toLowerCase();
      const sizeNum = Number(fileSize ?? 0);
      const ext = String(fileName ?? '').split('.').pop()?.toLowerCase() ?? '';

      if (!cleanOrderId || !ALLOWED_EVIDENCE_MIME_TYPES.has(cleanMime) || !ALLOWED_EVIDENCE_EXTS.has(ext)) {
        return res.status(400).json({
          error: 'Only JPG, PNG, WEBP images or MP4, WEBM, MOV videos are supported.',
        });
      }
      const isVideo = cleanMime.startsWith('video/');
      const maxBytes = isVideo ? 20 * 1024 * 1024 : 5 * 1024 * 1024;
      if (!Number.isFinite(sizeNum) || sizeNum <= 0 || sizeNum > maxBytes) {
        return res.status(400).json({
          error: isVideo
            ? 'Video evidence must be 20 MB or smaller.'
            : 'Image evidence must be 5 MB or smaller.',
        });
      }

      // Verify caller owns the order before issuing a signed upload URL
      const { data: orderRow, error: orderErr } = await supabaseAdmin
        .from('orders')
        .select('id, user_id')
        .eq('id', cleanOrderId)
        .maybeSingle();

      if (orderErr || !orderRow || orderRow.user_id !== auth.user.id) {
        return res.status(403).json({ error: 'Order ownership verification failed.' });
      }

      const storagePath = `${auth.user.id}/${cleanOrderId}/${Date.now()}-${crypto.randomBytes(6).toString('hex')}.${ext}`;
      const { data: signed, error: signErr } = await supabaseAdmin.storage
        .from('order-evidence')
        .createSignedUploadUrl(storagePath);

      if (signErr || !signed) {
        return res.status(503).json({
          error: 'Private evidence storage bucket is not ready yet. Please try submitting without attachments or after storage setup.',
        });
      }

      return res.json({
        path: storagePath,
        token: signed.token,
        signedUrl: signed.signedUrl,
      });
    } catch {
      return res.status(500).json({ error: 'Unable to prepare evidence upload.' });
    }
  });

  app.get('/api/order-requests/mine', async (req, res) => {
    try {
      const supabaseAdmin = getServerSupabaseAdmin();
      if (!supabaseAdmin) {
        return res.status(503).json({
          code: 'REQUESTS_UNAVAILABLE',
          tablesReady: false,
          requests: [],
          error: 'Order request service is awaiting server database configuration.',
        });
      }
      const auth = await verifyAuthenticatedUser(req, supabaseAdmin);
      if (!auth.user) {
        return res.status(401).json({ error: auth.error || 'Authentication required.' });
      }

      const { data: rows, error } = await supabaseAdmin
        .from('order_requests')
        .select('*')
        .eq('user_id', auth.user.id)
        .order('created_at', { ascending: false });

      if (error) {
        if (error.code === '42P01' || error.code === 'PGRST205') {
          return res.json({ tablesReady: false, requests: [] });
        }
        return res.status(500).json({ error: 'Failed to load your order requests.' });
      }

      const requestIds = (rows ?? []).map((r) => String(r.id));
      let eventsMap = new Map<string, Array<Record<string, unknown>>>();
      if (requestIds.length > 0) {
        const { data: eventsRows } = await supabaseAdmin
          .from('order_request_events')
          .select('id, request_id, actor_role, old_status, new_status, note, customer_visible, created_at')
          .in('request_id', requestIds)
          .eq('customer_visible', true)
          .order('created_at', { ascending: true });

        if (Array.isArray(eventsRows)) {
          for (const ev of eventsRows) {
            const rid = String(ev.request_id);
            const list = eventsMap.get(rid) ?? [];
            list.push({
              id: String(ev.id),
              requestId: rid,
              actorRole: String(ev.actor_role),
              oldStatus: ev.old_status ? String(ev.old_status) : null,
              newStatus: String(ev.new_status),
              note: String(ev.note ?? ''),
              customerVisible: true,
              createdAt: String(ev.created_at),
            });
            eventsMap.set(rid, list);
          }
        }
      }

      const sanitized = await Promise.all(
        (rows ?? []).map(async (row) => {
          const base = stripAdminFieldsForCustomer(row as Record<string, unknown>);
          const evidenceFiles = await signEvidencePaths(supabaseAdmin, base.evidencePaths);
          return {
            ...base,
            evidenceFiles,
            events: eventsMap.get(base.id) ?? [],
          };
        })
      );

      return res.json({ tablesReady: true, requests: sanitized });
    } catch {
      return res.status(500).json({ error: 'Unable to fetch order requests.' });
    }
  });

  app.post('/api/order-requests', async (req, res) => {
    try {
      const supabaseAdmin = getServerSupabaseAdmin();
      if (!supabaseAdmin) {
        return res.status(503).json({
          error: 'Order request backend is not configured yet. Please complete server setup first.',
        });
      }
      const auth = await verifyAuthenticatedUser(req, supabaseAdmin);
      if (!auth.user) {
        return res.status(401).json({ error: auth.error || 'Authentication required.' });
      }

      const {
        orderId,
        orderItemId,
        requestType,
        reason,
        description,
        requestedSize,
        evidencePaths,
      } = req.body as {
        orderId?: string;
        orderItemId?: string | null;
        requestType?: OrderRequestType;
        reason?: string;
        description?: string;
        requestedSize?: string | null;
        evidencePaths?: string[];
      };

      if (!orderId || !requestType || !ALLOWED_REQUEST_TYPES.has(requestType)) {
        return res.status(400).json({ error: 'Valid order ID and request type are required.' });
      }

      const cleanReason = String(reason ?? '').trim();
      const cleanDescription = String(description ?? '').trim();
      const cleanRequestedSize = requestedSize ? String(requestedSize).trim() : null;

      if (!cleanReason || cleanReason.length > 200) {
        return res.status(400).json({ error: 'Please select or enter a valid reason.' });
      }
      if (cleanDescription.length > 2000) {
        return res.status(400).json({ error: 'Description must be under 2000 characters.' });
      }

      // Fetch authoritative order + items
      const { data: orderRow, error: orderErr } = await supabaseAdmin
        .from('orders')
        .select('*, order_items(*)')
        .eq('id', orderId)
        .maybeSingle();

      if (orderErr || !orderRow) {
        return res.status(404).json({ error: 'Order not found.' });
      }
      if (orderRow.user_id !== auth.user.id) {
        return res.status(403).json({ error: 'You can only submit requests for your own orders.' });
      }

      // Fetch existing requests for this order to enforce duplicate & exchange rules server-side
      const { data: existingRows, error: exErr } = await supabaseAdmin
        .from('order_requests')
        .select('id, order_item_id, request_type, status')
        .eq('order_id', orderId);

      if (exErr) {
        if (exErr.code === '42P01' || exErr.code === 'PGRST205') {
          return res.status(503).json({
            error: 'Order requests database table has not been migrated yet.',
          });
        }
        return res.status(500).json({ error: 'Could not verify existing order requests.' });
      }

      const existingRefs = (existingRows ?? []).map((r) => ({
        requestType: String(r.request_type) as OrderRequestType,
        status: String(r.status) as OrderRequestStatus,
        orderItemId: r.order_item_id ? String(r.order_item_id) : null,
      }));

      const orderItems = Array.isArray(orderRow.order_items)
        ? (orderRow.order_items as Array<Record<string, unknown>>)
        : [];
      const targetItem = orderItemId
        ? orderItems.find((it) => String(it.id) === String(orderItemId))
        : null;

      if (orderItemId && !targetItem) {
        return res.status(400).json({ error: 'Specified order item does not belong to this order.' });
      }

      // Determine whether item is a sale/offer item authoritatively
      let isSaleItem = Boolean(targetItem?.is_sale_item);
      if (!isSaleItem && targetItem?.product_id) {
        const { data: prodRow } = await supabaseAdmin
          .from('products')
          .select('price, original_price, discount_percent')
          .eq('id', String(targetItem.product_id))
          .maybeSingle();
        if (prodRow) {
          const orig = Number(prodRow.original_price ?? 0);
          const curr = Number(prodRow.price ?? 0);
          const disc = Number(prodRow.discount_percent ?? 0);
          if ((orig > curr && orig > 0) || disc > 0) {
            isSaleItem = true;
          }
        }
      }

      const orderStatus = String(orderRow.order_status);
      const deliveredAt = orderRow.delivered_at ? String(orderRow.delivered_at) : null;
      const updatedAt = orderRow.updated_at ? String(orderRow.updated_at) : null;

      // Authoritative business-rule validation per request type
      if (requestType === 'cancellation') {
        const check = isOrderCancellationEligible(orderStatus, existingRefs);
        if (!check.eligible) {
          return res.status(409).json({ error: check.reason });
        }
      } else if (requestType === 'return') {
        if (!targetItem) {
          return res.status(400).json({ error: 'Please select the product to return.' });
        }
        const check = isItemReturnEligible({
          orderStatus,
          deliveredAt,
          orderUpdatedAt: updatedAt,
          isSaleItem,
          orderItemId: String(targetItem.id),
          existingRequests: existingRefs,
        });
        if (!check.eligible) {
          return res.status(409).json({ error: check.reason });
        }
      } else if (requestType === 'exchange') {
        if (!targetItem) {
          return res.status(400).json({ error: 'Please select the product to exchange.' });
        }
        const check = isOrderExchangeEligible({
          orderStatus,
          existingRequests: existingRefs,
        });
        if (!check.eligible) {
          return res.status(409).json({ error: check.reason });
        }
        if (!cleanRequestedSize) {
          return res.status(400).json({ error: 'Please select a replacement size.' });
        }
        const origSize = String(targetItem.selected_size ?? '');
        if (cleanRequestedSize.toLowerCase() === origSize.toLowerCase()) {
          return res.status(400).json({
            error: 'Please choose a replacement size different from the original size.',
          });
        }
        // Check replacement size availability against product record when available
        if (targetItem.product_id) {
          const { data: prodRow } = await supabaseAdmin
            .from('products')
            .select('sizes, stock_count, size_inventory')
            .eq('id', String(targetItem.product_id))
            .maybeSingle();
          if (prodRow) {
            const availSizes = Array.isArray(prodRow.sizes)
              ? prodRow.sizes.map((s) => String(s))
              : [];
            if (availSizes.length > 0 && !availSizes.includes(cleanRequestedSize)) {
              return res.status(400).json({
                error: `Size ${cleanRequestedSize} is not offered for this product.`,
              });
            }
            const sizeInv = prodRow.size_inventory as Record<string, number> | null;
            if (
              sizeInv &&
              typeof sizeInv[cleanRequestedSize] === 'number' &&
              sizeInv[cleanRequestedSize] <= 0
            ) {
              return res.status(409).json({
                error: `Size ${cleanRequestedSize} is currently out of stock.`,
              });
            }
          }
        }
      } else if (requestType === 'damaged_incorrect') {
        const check = isDamageReportEligible({
          orderStatus,
          deliveredAt,
          orderUpdatedAt: updatedAt,
          orderItemId: targetItem ? String(targetItem.id) : null,
          existingRequests: existingRefs,
        });
        if (!check.eligible) {
          return res.status(409).json({ error: check.reason });
        }
        if (cleanDescription.length < 10) {
          return res.status(400).json({
            error: 'Please describe the issue in at least 10 characters.',
          });
        }
      }

      const safeEvidence = sanitizeEvidencePaths(evidencePaths, auth.user.id);

      const { data: created, error: insertErr } = await supabaseAdmin
        .from('order_requests')
        .insert({
          order_id: orderRow.id,
          order_number: String(orderRow.order_number),
          order_item_id: targetItem ? String(targetItem.id) : null,
          user_id: auth.user.id,
          request_type: requestType,
          reason: cleanReason,
          description: cleanDescription,
          product_name: targetItem ? String(targetItem.product_name) : null,
          original_size: targetItem ? String(targetItem.selected_size) : null,
          requested_size: requestType === 'exchange' ? cleanRequestedSize : null,
          is_sale_item: isSaleItem,
          evidence_paths: safeEvidence,
          status: 'submitted',
          is_read_by_admin: false,
        })
        .select('*')
        .single();

      if (insertErr || !created) {
        if (insertErr?.code === '23505') {
          return res.status(409).json({
            error:
              requestType === 'exchange'
                ? 'Only one free size exchange is permitted per order.'
                : 'A request of this type already exists for this order or item.',
          });
        }
        return res.status(500).json({ error: 'Failed to submit order request.' });
      }

      await supabaseAdmin.from('order_request_events').insert({
        request_id: created.id,
        actor_user_id: auth.user.id,
        actor_role: 'customer',
        old_status: null,
        new_status: 'submitted',
        note: `Request submitted by customer: ${cleanReason}`,
        customer_visible: true,
      });

      const sanitized = stripAdminFieldsForCustomer(created as Record<string, unknown>);
      return res.status(201).json({ request: sanitized });
    } catch {
      return res.status(500).json({ error: 'Unexpected error while submitting request.' });
    }
  });

  // ── ADMIN ORDER REQUESTS & CONTACT INQUIRIES (Strictly admin_roles verified) ──

  app.get('/api/admin/order-requests', async (req, res) => {
    try {
      const authHeader = req.headers.authorization ?? '';
      if (!authHeader.startsWith('Bearer ') || !authHeader.slice(7).trim()) {
        return res.status(401).json({ error: 'Authentication required.' });
      }
      const supabaseAdmin = getServerSupabaseAdmin();
      if (!supabaseAdmin) {
        return res.status(503).json({ tablesReady: false, requests: [], unreadCount: 0, pendingCount: 0, error: 'Server database not configured.' });
      }
      const adminAuth = await verifyAdminUser(req, supabaseAdmin);
      if (!adminAuth.user) {
        return res.status(adminAuth.status).json({ error: adminAuth.error });
      }

      const { data: rows, error } = await supabaseAdmin
        .from('order_requests')
        .select(
          `*,
           orders (shipping_name, shipping_phone, order_status, payment_status, total_amount, refused_deduction_applied),
           profiles:user_id (full_name, email, phone)`
        )
        .order('created_at', { ascending: false });

      if (error) {
        // Fallback query without profiles join if FK name differs
        const { data: fallbackRows, error: fbErr } = await supabaseAdmin
          .from('order_requests')
          .select(
            `*,
             orders (shipping_name, shipping_phone, order_status, payment_status, total_amount, refused_deduction_applied)`
          )
          .order('created_at', { ascending: false });

        if (fbErr) {
          if (fbErr.code === '42P01' || fbErr.code === 'PGRST205') {
            return res.json({ tablesReady: false, requests: [], unreadCount: 0, pendingCount: 0 });
          }
          return res.status(500).json({ error: fbErr.message });
        }

        const reqList = await buildAdminRequestList(supabaseAdmin, fallbackRows ?? []);
        return res.json(reqList);
      }

      const reqList = await buildAdminRequestList(supabaseAdmin, rows ?? []);
      return res.json(reqList);
    } catch {
      return res.status(500).json({ error: 'Failed to fetch admin order requests.' });
    }
  });

  async function buildAdminRequestList(
    supabaseAdmin: SupabaseClient,
    rawRows: Array<Record<string, unknown>>
  ) {
    const requestIds = rawRows.map((r) => String(r.id));
    const eventsMap = new Map<string, Array<Record<string, unknown>>>();

    if (requestIds.length > 0) {
      const { data: evRows } = await supabaseAdmin
        .from('order_request_events')
        .select('*')
        .in('request_id', requestIds)
        .order('created_at', { ascending: true });
      if (Array.isArray(evRows)) {
        for (const ev of evRows) {
          const rid = String(ev.request_id);
          const list = eventsMap.get(rid) ?? [];
          list.push({
            id: String(ev.id),
            requestId: rid,
            actorRole: String(ev.actor_role),
            oldStatus: ev.old_status ? String(ev.old_status) : null,
            newStatus: String(ev.new_status),
            note: String(ev.note ?? ''),
            customerVisible: Boolean(ev.customer_visible),
            createdAt: String(ev.created_at),
          });
          eventsMap.set(rid, list);
        }
      }
    }

    const requests = await Promise.all(
      rawRows.map(async (row) => {
        const orderRel = row.orders as Record<string, unknown> | null;
        const profRel = row.profiles as Record<string, unknown> | null;
        const paths = Array.isArray(row.evidence_paths)
          ? row.evidence_paths.map((p) => String(p))
          : [];
        const evidenceFiles = await signEvidencePaths(supabaseAdmin, paths);
        return {
          id: String(row.id),
          orderId: String(row.order_id),
          orderNumber: String(row.order_number),
          orderItemId: (row.order_item_id as string | null) ?? null,
          userId: String(row.user_id),
          customerName: String(profRel?.full_name || orderRel?.shipping_name || 'Customer'),
          customerEmail: String(profRel?.email || ''),
          customerPhone: String(profRel?.phone || orderRel?.shipping_phone || ''),
          orderPaymentStatus: orderRel?.payment_status ? String(orderRel.payment_status) : undefined,
          orderStatus: orderRel?.order_status ? String(orderRel.order_status) : undefined,
          orderTotalAmount:
            orderRel?.total_amount !== undefined ? Number(orderRel.total_amount) : undefined,
          orderRefusedDeductionApplied: Boolean(orderRel?.refused_deduction_applied),
          requestType: String(row.request_type) as OrderRequestType,
          reason: String(row.reason ?? ''),
          description: String(row.description ?? ''),
          productName: (row.product_name as string | null) ?? null,
          originalSize: (row.original_size as string | null) ?? null,
          requestedSize: (row.requested_size as string | null) ?? null,
          isSaleItem: Boolean(row.is_sale_item),
          evidencePaths: paths,
          evidenceFiles,
          status: String(row.status) as OrderRequestStatus,
          rejectionReason: (row.rejection_reason as string | null) ?? null,
          adminNotes: (row.admin_notes as string | null) ?? null,
          pickupDetails: (row.pickup_details as string | null) ?? null,
          inspectionNotes: (row.inspection_notes as string | null) ?? null,
          refundReference: (row.refund_reference as string | null) ?? null,
          refundAmount:
            row.refund_amount !== null && row.refund_amount !== undefined
              ? Number(row.refund_amount)
              : null,
          refundDeduction: Number(row.refund_deduction ?? 0),
          replacementCourier: (row.replacement_courier as string | null) ?? null,
          replacementTracking: (row.replacement_tracking as string | null) ?? null,
          isReadByAdmin: Boolean(row.is_read_by_admin),
          events: eventsMap.get(String(row.id)) ?? [],
          createdAt: String(row.created_at),
          updatedAt: String(row.updated_at),
        };
      })
    );

    const unreadCount = requests.filter((r) => !r.isReadByAdmin).length;
    const pendingCount = requests.filter((r) =>
      ['submitted', 'under_review'].includes(r.status)
    ).length;

    return { tablesReady: true, requests, unreadCount, pendingCount };
  }

  app.patch('/api/admin/order-requests/:id', async (req, res) => {
    try {
      const supabaseAdmin = getServerSupabaseAdmin();
      if (!supabaseAdmin) {
        return res.status(503).json({ error: 'Server database not configured.' });
      }
      const adminAuth = await verifyAdminUser(req, supabaseAdmin);
      if (!adminAuth.user) {
        return res.status(adminAuth.status).json({ error: adminAuth.error });
      }

      const requestId = String(req.params.id ?? '').trim();
      const {
        status,
        rejectionReason,
        adminNotes,
        pickupDetails,
        inspectionNotes,
        refundReference,
        refundAmount,
        applyRefusedPrepaidDeduction,
        replacementCourier,
        replacementTracking,
        isReadByAdmin,
        cancelOrderToo,
      } = req.body as {
        status?: OrderRequestStatus;
        rejectionReason?: string;
        adminNotes?: string;
        pickupDetails?: string;
        inspectionNotes?: string;
        refundReference?: string;
        refundAmount?: number | null;
        applyRefusedPrepaidDeduction?: boolean;
        replacementCourier?: string;
        replacementTracking?: string;
        isReadByAdmin?: boolean;
        cancelOrderToo?: boolean;
      };

      const { data: existing, error: exErr } = await supabaseAdmin
        .from('order_requests')
        .select('*, orders(id, total_amount, payment_status, refused_deduction_applied)')
        .eq('id', requestId)
        .maybeSingle();

      if (exErr || !existing) {
        return res.status(404).json({ error: 'Order request not found.' });
      }

      const nextStatus = status ?? (String(existing.status) as OrderRequestStatus);
      if (!ALLOWED_REQUEST_STATUSES.has(nextStatus)) {
        return res.status(400).json({ error: 'Invalid request status.' });
      }

      const cleanRef =
        refundReference !== undefined
          ? String(refundReference).trim()
          : String(existing.refund_reference ?? '').trim();

      if (nextStatus === 'rejected' && !String(rejectionReason ?? existing.rejection_reason ?? '').trim()) {
        return res.status(400).json({
          error: 'Please provide a reason when rejecting a customer request.',
        });
      }
      if (nextStatus === 'refund_completed' && !cleanRef) {
        return res.status(400).json({
          error: 'Enter the confirmed bank/gateway refund reference before marking Refund Completed.',
        });
      }

      const orderRel = existing.orders as {
        id: string;
        total_amount: number;
        payment_status: string;
        refused_deduction_applied: boolean;
      } | null;

      let computedDeduction = Number(existing.refund_deduction ?? 0);
      let computedRefundAmount =
        refundAmount !== undefined ? refundAmount : (existing.refund_amount as number | null);

      // Single total ₹49 cancellation deduction guard for refused/undelivered prepaid orders
      if (applyRefusedPrepaidDeduction && orderRel) {
        const calc = calculateRefusedPrepaidRefund(
          Number(orderRel.total_amount ?? 0),
          Boolean(orderRel.refused_deduction_applied)
        );
        computedDeduction = calc.deduction;
        computedRefundAmount = calc.refundAmount;
        if (!orderRel.refused_deduction_applied) {
          await supabaseAdmin
            .from('orders')
            .update({
              refused_deduction_applied: true,
              updated_at: new Date().toISOString(),
            })
            .eq('id', orderRel.id);
        }
      }

      const nowIso = new Date().toISOString();
      const updatePayload: Record<string, unknown> = {
        status: nextStatus,
        is_read_by_admin: isReadByAdmin === undefined ? true : Boolean(isReadByAdmin),
        updated_at: nowIso,
      };
      if (rejectionReason !== undefined) updatePayload.rejection_reason = String(rejectionReason).trim() || null;
      if (adminNotes !== undefined) updatePayload.admin_notes = String(adminNotes).trim() || null;
      if (pickupDetails !== undefined) updatePayload.pickup_details = String(pickupDetails).trim() || null;
      if (inspectionNotes !== undefined) updatePayload.inspection_notes = String(inspectionNotes).trim() || null;
      if (refundReference !== undefined) updatePayload.refund_reference = cleanRef || null;
      if (computedRefundAmount !== undefined) updatePayload.refund_amount = computedRefundAmount;
      updatePayload.refund_deduction = computedDeduction;
      if (replacementCourier !== undefined) updatePayload.replacement_courier = String(replacementCourier).trim() || null;
      if (replacementTracking !== undefined) updatePayload.replacement_tracking = String(replacementTracking).trim() || null;

      const { error: updErr } = await supabaseAdmin
        .from('order_requests')
        .update(updatePayload)
        .eq('id', requestId);

      if (updErr) {
        return res.status(500).json({ error: updErr.message });
      }

      if (cancelOrderToo && existing.request_type === 'cancellation' && orderRel) {
        await supabaseAdmin
          .from('orders')
          .update({ order_status: 'cancelled', updated_at: nowIso })
          .eq('id', orderRel.id);
      }

      // Append audit trail event
      const oldStatus = String(existing.status);
      if (oldStatus !== nextStatus || pickupDetails || inspectionNotes || cleanRef) {
        const noteParts: string[] = [];
        if (oldStatus !== nextStatus) noteParts.push(`Status updated to ${nextStatus.replace(/_/g, ' ')}.`);
        if (nextStatus === 'rejected' && rejectionReason) noteParts.push(`Reason: ${rejectionReason.trim()}`);
        if (pickupDetails) noteParts.push(`Pickup update: ${pickupDetails.trim()}`);
        if (inspectionNotes) noteParts.push(`Inspection: ${inspectionNotes.trim()}`);
        if (applyRefusedPrepaidDeduction && computedDeduction > 0) {
          noteParts.push(`Total ₹${computedDeduction} refused-order cancellation fee applied (no separate shipping fee deducted).`);
        }
        if (cleanRef && nextStatus === 'refund_completed') noteParts.push(`Refund reference: ${cleanRef}`);
        if (replacementTracking) noteParts.push(`Replacement tracking: ${replacementTracking.trim()}`);

        await supabaseAdmin.from('order_request_events').insert({
          request_id: requestId,
          actor_user_id: adminAuth.user.id,
          actor_role: 'admin',
          old_status: oldStatus,
          new_status: nextStatus,
          note: noteParts.join(' '),
          customer_visible: true,
        });
      }

      if (adminNotes !== undefined && String(adminNotes).trim() !== String(existing.admin_notes ?? '').trim()) {
        await supabaseAdmin.from('order_request_events').insert({
          request_id: requestId,
          actor_user_id: adminAuth.user.id,
          actor_role: 'admin',
          old_status: nextStatus,
          new_status: nextStatus,
          note: `Internal note updated: ${String(adminNotes).trim()}`,
          customer_visible: false,
        });
      }

      return res.json({ updated: true, status: nextStatus, refundDeduction: computedDeduction, refundAmount: computedRefundAmount });
    } catch {
      return res.status(500).json({ error: 'Failed to update order request.' });
    }
  });

  app.get('/api/admin/contact-inquiries', async (req, res) => {
    try {
      const authHeader = req.headers.authorization ?? '';
      if (!authHeader.startsWith('Bearer ') || !authHeader.slice(7).trim()) {
        return res.status(401).json({ error: 'Authentication required.' });
      }
      const supabaseAdmin = getServerSupabaseAdmin();
      if (!supabaseAdmin) {
        return res.status(503).json({ tablesReady: false, inquiries: [], unreadCount: 0, error: 'Server database not configured.' });
      }
      const adminAuth = await verifyAdminUser(req, supabaseAdmin);
      if (!adminAuth.user) {
        return res.status(adminAuth.status).json({ error: adminAuth.error });
      }

      const { data, error } = await supabaseAdmin
        .from('contact_inquiries')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        if (error.code === '42P01' || error.code === 'PGRST205') {
          return res.json({ tablesReady: false, inquiries: [], unreadCount: 0 });
        }
        return res.status(500).json({ error: error.message });
      }

      const inquiries = (data ?? []).map((row) => ({
        id: String(row.id),
        fullName: String(row.full_name),
        email: String(row.email),
        phone: String(row.phone ?? ''),
        orderNumber: String(row.order_number ?? ''),
        message: String(row.message),
        status: String(row.status) as 'new' | 'in_progress' | 'resolved',
        adminNotes: String(row.admin_notes ?? ''),
        isReadByAdmin: Boolean(row.is_read_by_admin),
        createdAt: String(row.created_at),
        updatedAt: String(row.updated_at),
      }));
      const unreadCount = inquiries.filter((i) => !i.isReadByAdmin).length;
      return res.json({ tablesReady: true, inquiries, unreadCount });
    } catch {
      return res.status(500).json({ error: 'Failed to load contact enquiries.' });
    }
  });

  app.patch('/api/admin/contact-inquiries/:id', async (req, res) => {
    try {
      const supabaseAdmin = getServerSupabaseAdmin();
      if (!supabaseAdmin) {
        return res.status(503).json({ error: 'Server database not configured.' });
      }
      const adminAuth = await verifyAdminUser(req, supabaseAdmin);
      if (!adminAuth.user) {
        return res.status(adminAuth.status).json({ error: adminAuth.error });
      }

      const id = String(req.params.id ?? '').trim();
      const { status, adminNotes, isReadByAdmin } = req.body as {
        status?: 'new' | 'in_progress' | 'resolved';
        adminNotes?: string;
        isReadByAdmin?: boolean;
      };

      const updatePayload: Record<string, unknown> = {
        updated_at: new Date().toISOString(),
        is_read_by_admin: isReadByAdmin === undefined ? true : Boolean(isReadByAdmin),
      };
      if (status && ['new', 'in_progress', 'resolved'].includes(status)) {
        updatePayload.status = status;
      }
      if (adminNotes !== undefined) {
        updatePayload.admin_notes = String(adminNotes).trim();
      }

      const { error } = await supabaseAdmin
        .from('contact_inquiries')
        .update(updatePayload)
        .eq('id', id);

      if (error) return res.status(500).json({ error: error.message });
      return res.json({ updated: true });
    } catch {
      return res.status(500).json({ error: 'Failed to update contact enquiry.' });
    }
  });

  // Vite dev middleware or production static assets
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'custom',
    });
    app.use(vite.middlewares);

    app.use('*', async (req, res, next) => {
      if (
        req.method !== 'GET' ||
        req.originalUrl.startsWith('/api/') ||
        (path.extname(req.path) && !req.path.endsWith('.html'))
      ) {
        return next();
      }
      try {
        const indexPath = path.resolve(__dirname, 'index.html');
        const template = fs.readFileSync(indexPath, 'utf8');
        const transformed = await vite.transformIndexHtml(req.originalUrl, template);
        const html = injectPublicConfigIntoHtml(transformed);
        res.status(200).set({
          'Content-Type': 'text/html',
          'Cache-Control': 'no-store',
        });
        return res.send(html);
      } catch (err) {
        if (err instanceof Error) {
          vite.ssrFixStacktrace(err);
        }
        return next(err);
      }
    });
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir, { index: false }));
    app.get('*', (_req, res) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        const template = fs.readFileSync(indexPath, 'utf8');
        const html = injectPublicConfigIntoHtml(template);
        res.status(200).set({
          'Content-Type': 'text/html',
          'Cache-Control': 'no-store',
        });
        res.send(html);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`HOUSE OF RUTU server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
