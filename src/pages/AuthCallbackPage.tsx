import { useEffect, useRef, useState } from 'react';
import type { EmailOtpType } from '@supabase/supabase-js';
import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { PageMeta } from '@/src/components/PageMeta';
import { siteConfig } from '@/src/config/siteConfig';
import { ensureSupabaseClient } from '@/src/lib/supabaseClient';

const VALID_EMAIL_OTP_TYPES = new Set<EmailOtpType>([
  'signup',
  'invite',
  'magiclink',
  'recovery',
  'email_change',
  'email',
]);

function getSafeNextPath(rawNext: string | null, fallback = '/account'): string {
  if (!rawNext) return fallback;
  const trimmed = rawNext.trim();
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed;
  }
  return fallback;
}

export function AuthCallbackPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const handledRef = useRef(false);

  const [status, setStatus] = useState<'verifying' | 'success' | 'error'>(
    'verifying'
  );
  const [title, setTitle] = useState('Confirming Your Account');
  const [message, setMessage] = useState(
    'Please wait a moment while we verify your authentication link.'
  );
  const [errorDetail, setErrorDetail] = useState('');

  useEffect(() => {
    if (handledRef.current) return;
    handledRef.current = true;

    let cancelled = false;
    let redirectTimer: number | undefined;
    let unsubscribe: (() => void) | undefined;

    const finishSuccess = (targetPath: string, successTitle: string, successMsg: string) => {
      if (cancelled) return;
      setStatus('success');
      setTitle(successTitle);
      setMessage(successMsg);
      redirectTimer = window.setTimeout(() => {
        if (!cancelled) {
          navigate(targetPath, { replace: true });
        }
      }, 900);
    };

    const finishError = (detail: string) => {
      if (cancelled) return;
      setStatus('error');
      setTitle('Verification Link Could Not Be Completed');
      setErrorDetail(detail);
    };

    (async () => {
      // 1. Check both query params and hash fragment for Supabase error details
      const hashParams = new URLSearchParams(
        window.location.hash.replace(/^#/, '')
      );
      const urlError =
        searchParams.get('error_description') ||
        searchParams.get('error') ||
        hashParams.get('error_description') ||
        hashParams.get('error');

      if (urlError) {
        finishError(
          decodeURIComponent(urlError.replace(/\+/g, ' ')) ||
            'The verification link is invalid or has expired.'
        );
        return;
      }

      const client = await ensureSupabaseClient();
      if (!client) {
        finishError(
          'Authentication service is not configured yet. Please contact support.'
        );
        return;
      }

      const typeParam =
        searchParams.get('type') || hashParams.get('type') || '';
      const isRecovery = typeParam === 'recovery';
      const defaultTarget = isRecovery ? '/reset-password' : '/account';
      const safeNext = getSafeNextPath(searchParams.get('next'), defaultTarget);
      const finalTarget =
        isRecovery && safeNext === '/account' ? '/reset-password' : safeNext;

      // 2. PKCE flow (?code=...)
      const code = searchParams.get('code');
      if (code) {
        const { error } = await client.auth.exchangeCodeForSession(code);
        if (error) {
          finishError(error.message);
          return;
        }
        finishSuccess(
          finalTarget,
          isRecovery ? 'Reset Link Verified' : 'Email Confirmed',
          isRecovery
            ? 'Redirecting you to set a new password...'
            : 'Your account is confirmed. Redirecting to My Account...'
        );
        return;
      }

      // 3. Token-hash OTP verification (?token_hash=...&type=...)
      const tokenHash = searchParams.get('token_hash');
      if (tokenHash && VALID_EMAIL_OTP_TYPES.has(typeParam as EmailOtpType)) {
        const { error } = await client.auth.verifyOtp({
          token_hash: tokenHash,
          type: typeParam as EmailOtpType,
        });
        if (error) {
          finishError(error.message);
          return;
        }
        finishSuccess(
          finalTarget,
          isRecovery ? 'Reset Link Verified' : 'Email Confirmed',
          isRecovery
            ? 'Redirecting you to set a new password...'
            : 'Your account is confirmed. Redirecting to My Account...'
        );
        return;
      }

      // 4. Implicit hash fragment (#access_token=...) or already-processed session
      const hasHashTokens =
        hashParams.has('access_token') || hashParams.has('refresh_token');

      const { data: sessionData, error: sessionErr } =
        await client.auth.getSession();
      if (sessionErr) {
        finishError(sessionErr.message);
        return;
      }

      if (sessionData.session) {
        finishSuccess(
          finalTarget,
          isRecovery ? 'Reset Link Verified' : 'Email Confirmed',
          isRecovery
            ? 'Redirecting you to set a new password...'
            : 'Your account is confirmed. Redirecting to My Account...'
        );
        return;
      }

      if (!hasHashTokens) {
        finishError(
          'No verification token was found in this link, or it has already been used. Please sign in or request a new link.'
        );
        return;
      }

      // Wait briefly for detectSessionInUrl async processing if hash tokens exist
      const {
        data: { subscription },
      } = client.auth.onAuthStateChange((event, nextSession) => {
        if (nextSession || event === 'PASSWORD_RECOVERY') {
          const target =
            event === 'PASSWORD_RECOVERY' ? '/reset-password' : finalTarget;
          finishSuccess(
            target,
            event === 'PASSWORD_RECOVERY' || isRecovery
              ? 'Reset Link Verified'
              : 'Email Confirmed',
            event === 'PASSWORD_RECOVERY' || isRecovery
              ? 'Redirecting you to set a new password...'
              : 'Your account is confirmed. Redirecting to My Account...'
          );
        }
      });
      unsubscribe = () => subscription.unsubscribe();

      window.setTimeout(() => {
        if (!cancelled) {
          setStatus((current) => {
            if (current === 'verifying') {
              setTitle('Verification Link Could Not Be Completed');
              setErrorDetail(
                'Your confirmation link may have expired or already been used. Please sign in or request a new link.'
              );
              return 'error';
            }
            return current;
          });
        }
      }, 3500);
    })();

    return () => {
      cancelled = true;
      if (redirectTimer) window.clearTimeout(redirectTimer);
      unsubscribe?.();
    };
  }, [navigate, searchParams]);

  return (
    <div className="bg-brand-ivory py-16 sm:py-24 px-4">
      <PageMeta title={`Account Verification — ${siteConfig.brandName}`} />
      <div className="max-w-md mx-auto border border-brand-gold/45 rounded-[24px] bg-brand-stone p-8 sm:p-10 text-center space-y-5">
        <div className="w-12 h-12 mx-auto bg-brand-purple text-brand-ivory border border-brand-gold/60 rounded-full flex items-center justify-center">
          {status === 'verifying' && <Loader2 className="w-5 h-5 animate-spin text-brand-gold" />}
          {status === 'success' && <CheckCircle2 className="w-6 h-6 text-brand-gold" />}
          {status === 'error' && <AlertCircle className="w-6 h-6 text-brand-gold" />}
        </div>

        <p className="text-[11px] uppercase tracking-[0.18em] text-brand-purple font-medium">
          {siteConfig.brandName} · Account Security
        </p>

        <h1 className="font-editorial text-3xl font-medium text-brand-charcoal">
          {title}
        </h1>

        {status !== 'error' ? (
          <p className="text-sm text-brand-charcoal/80">{message}</p>
        ) : (
          <div className="space-y-5">
            <p className="p-3.5 bg-brand-purple/8 border border-brand-purple/40 rounded-[14px] text-xs text-brand-purple">
              {errorDetail}
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link
                to="/login"
                className="px-6 py-3 bg-brand-purple text-brand-ivory text-xs font-semibold uppercase tracking-[0.14em] rounded-full hover:bg-brand-purple-hover transition-colors"
              >
                Sign In
              </Link>
              <Link
                to="/forgot-password"
                className="px-6 py-3 border border-brand-purple text-brand-purple text-xs font-semibold uppercase tracking-[0.14em] rounded-full bg-brand-ivory hover:bg-brand-purple hover:text-brand-ivory transition-colors"
              >
                Reset Password
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
