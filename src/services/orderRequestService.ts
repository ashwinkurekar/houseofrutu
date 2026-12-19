import { ensureSupabaseClient } from '@/src/lib/supabaseClient';
import {
  ContactInquiryRecord,
  OrderRequestRecord,
  OrderRequestStatus,
  OrderRequestType,
} from '@/src/types/store';

export async function submitContactInquiry(input: {
  fullName: string;
  email: string;
  phone?: string;
  orderNumber?: string;
  message: string;
  website?: string; // honeypot
}): Promise<{ ok: boolean; message?: string; error?: string }> {
  try {
    const res = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    });
    const data = (await res.json()) as {
      submitted?: boolean;
      message?: string;
      error?: string;
    };
    if (!res.ok || !data.submitted) {
      return {
        ok: false,
        error:
          data.error ||
          'Unable to submit your enquiry right now. Please email hello@houseofrutu.in.',
      };
    }
    return {
      ok: true,
      message: data.message || 'Your enquiry has been received by our support team.',
    };
  } catch {
    return {
      ok: false,
      error:
        'Network error while submitting your enquiry. Your message was not saved or emailed. Please try again or email hello@houseofrutu.in.',
    };
  }
}

export async function uploadOrderEvidenceFile(
  accessToken: string,
  orderId: string,
  file: File
): Promise<{ path?: string; error?: string }> {
  try {
    const urlRes = await fetch('/api/order-requests/evidence-url', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        orderId,
        fileName: file.name,
        contentType: file.type,
        fileSize: file.size,
      }),
    });
    const urlData = (await urlRes.json()) as {
      path?: string;
      token?: string;
      error?: string;
    };
    if (!urlRes.ok || !urlData.path || !urlData.token) {
      return {
        error:
          urlData.error ||
          'Unable to prepare private file upload right now.',
      };
    }

    const client = await ensureSupabaseClient();
    if (!client) {
      return { error: 'Storage service is unavailable right now.' };
    }

    const { error: uploadErr } = await client.storage
      .from('order-evidence')
      .uploadToSignedUrl(urlData.path, urlData.token, file, {
        contentType: file.type,
      });

    if (uploadErr) {
      return { error: uploadErr.message || 'File upload failed.' };
    }

    return { path: urlData.path };
  } catch {
    return { error: 'Network error while uploading evidence file.' };
  }
}

export async function fetchMyOrderRequests(accessToken: string): Promise<{
  tablesReady: boolean;
  requests: OrderRequestRecord[];
  error?: string;
}> {
  try {
    const res = await fetch('/api/order-requests/mine', {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    const data = (await res.json()) as {
      tablesReady?: boolean;
      requests?: OrderRequestRecord[];
      error?: string;
    };
    if (!res.ok) {
      return {
        tablesReady: false,
        requests: [],
        error: data.error || 'Unable to load order requests.',
      };
    }
    return {
      tablesReady: Boolean(data.tablesReady),
      requests: Array.isArray(data.requests) ? data.requests : [],
    };
  } catch {
    return {
      tablesReady: false,
      requests: [],
      error: 'Unable to reach order request service.',
    };
  }
}

export async function createCustomerOrderRequest(
  accessToken: string,
  payload: {
    orderId: string;
    orderItemId?: string | null;
    requestType: OrderRequestType;
    reason: string;
    description: string;
    requestedSize?: string | null;
    evidencePaths?: string[];
  }
): Promise<{ request?: OrderRequestRecord; error?: string }> {
  try {
    const res = await fetch('/api/order-requests', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify(payload),
    });
    const data = (await res.json()) as {
      request?: OrderRequestRecord;
      error?: string;
    };
    if (!res.ok || !data.request) {
      return { error: data.error || 'Could not submit your request.' };
    }
    return { request: data.request };
  } catch {
    return { error: 'Network error while submitting request. Please try again.' };
  }
}

export async function fetchAdminOrderRequests(accessToken: string): Promise<{
  tablesReady: boolean;
  requests: OrderRequestRecord[];
  unreadCount: number;
  pendingCount: number;
  error?: string;
}> {
  try {
    const res = await fetch('/api/admin/order-requests', {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    const data = (await res.json()) as {
      tablesReady?: boolean;
      requests?: OrderRequestRecord[];
      unreadCount?: number;
      pendingCount?: number;
      error?: string;
    };
    if (!res.ok) {
      return {
        tablesReady: false,
        requests: [],
        unreadCount: 0,
        pendingCount: 0,
        error: data.error || 'Failed to load order requests.',
      };
    }
    return {
      tablesReady: Boolean(data.tablesReady),
      requests: Array.isArray(data.requests) ? data.requests : [],
      unreadCount: Number(data.unreadCount ?? 0),
      pendingCount: Number(data.pendingCount ?? 0),
    };
  } catch {
    return {
      tablesReady: false,
      requests: [],
      unreadCount: 0,
      pendingCount: 0,
      error: 'Unable to load order requests.',
    };
  }
}

export async function updateAdminOrderRequest(
  accessToken: string,
  requestId: string,
  payload: {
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
  }
): Promise<{ ok: boolean; error?: string; refundDeduction?: number; refundAmount?: number | null }> {
  try {
    const res = await fetch(`/api/admin/order-requests/${encodeURIComponent(requestId)}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify(payload),
    });
    const data = (await res.json()) as {
      updated?: boolean;
      error?: string;
      refundDeduction?: number;
      refundAmount?: number | null;
    };
    if (!res.ok || !data.updated) {
      return { ok: false, error: data.error || 'Failed to update request.' };
    }
    return {
      ok: true,
      refundDeduction: data.refundDeduction,
      refundAmount: data.refundAmount,
    };
  } catch {
    return { ok: false, error: 'Network error while updating request.' };
  }
}

export async function fetchAdminContactInquiries(accessToken: string): Promise<{
  tablesReady: boolean;
  inquiries: ContactInquiryRecord[];
  unreadCount: number;
  error?: string;
}> {
  try {
    const res = await fetch('/api/admin/contact-inquiries', {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    const data = (await res.json()) as {
      tablesReady?: boolean;
      inquiries?: ContactInquiryRecord[];
      unreadCount?: number;
      error?: string;
    };
    if (!res.ok) {
      return {
        tablesReady: false,
        inquiries: [],
        unreadCount: 0,
        error: data.error || 'Failed to load enquiries.',
      };
    }
    return {
      tablesReady: Boolean(data.tablesReady),
      inquiries: Array.isArray(data.inquiries) ? data.inquiries : [],
      unreadCount: Number(data.unreadCount ?? 0),
    };
  } catch {
    return {
      tablesReady: false,
      inquiries: [],
      unreadCount: 0,
      error: 'Unable to load enquiries.',
    };
  }
}

export async function updateAdminContactInquiry(
  accessToken: string,
  inquiryId: string,
  payload: {
    status?: 'new' | 'in_progress' | 'resolved';
    adminNotes?: string;
    isReadByAdmin?: boolean;
  }
): Promise<{ ok: boolean; error?: string }> {
  try {
    const res = await fetch(`/api/admin/contact-inquiries/${encodeURIComponent(inquiryId)}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify(payload),
    });
    const data = (await res.json()) as { updated?: boolean; error?: string };
    if (!res.ok || !data.updated) {
      return { ok: false, error: data.error || 'Failed to update enquiry.' };
    }
    return { ok: true };
  } catch {
    return { ok: false, error: 'Network error while updating enquiry.' };
  }
}
