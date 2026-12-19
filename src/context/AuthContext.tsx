import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import type { Session, User } from '@supabase/supabase-js';
import {
  ensureSupabaseClient,
  getAuthRedirectOrigin,
  isSupabaseConfigured,
  supabase,
} from '@/src/lib/supabaseClient';
import { CustomerProfile } from '@/src/types/store';

interface AuthActionResult {
  error?: string;
  needsEmailConfirmation?: boolean;
}

interface AuthContextValue {
  user: User | null;
  session: Session | null;
  profile: CustomerProfile | null;
  isAdmin: boolean;
  loading: boolean;
  isConfigured: boolean;
  signUp: (
    fullName: string,
    email: string,
    password: string,
    marketingConsent?: boolean
  ) => Promise<AuthActionResult>;
  signIn: (email: string, password: string) => Promise<AuthActionResult>;
  signOut: () => Promise<void>;
  requestPasswordReset: (email: string) => Promise<AuthActionResult>;
  updatePassword: (newPassword: string) => Promise<AuthActionResult>;
  updateProfile: (
    fullName: string,
    phone: string
  ) => Promise<AuthActionResult>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<CustomerProfile | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isConfigured, setIsConfigured] = useState<boolean>(isSupabaseConfigured);
  const [loading, setLoading] = useState<boolean>(true);

  const loadUserMeta = useCallback(async (activeUser: User | null) => {
    const client = supabase;
    if (!activeUser || !client) {
      setProfile(null);
      setIsAdmin(false);
      return;
    }

    const fallbackProfile: CustomerProfile = {
      id: activeUser.id,
      fullName:
        String(activeUser.user_metadata?.full_name ?? '').trim() ||
        activeUser.email?.split('@')[0] ||
        'Customer',
      email: activeUser.email ?? '',
      phone: String(activeUser.user_metadata?.phone ?? ''),
    };

    try {
      const { data: profData, error: profErr } = await client
        .from('profiles')
        .select('id, full_name, email, phone')
        .eq('id', activeUser.id)
        .maybeSingle();

      if (!profErr && profData) {
        setProfile({
          id: profData.id,
          fullName: profData.full_name || fallbackProfile.fullName,
          email: profData.email || fallbackProfile.email,
          phone: profData.phone || '',
        });
      } else {
        setProfile(fallbackProfile);
      }
    } catch {
      setProfile(fallbackProfile);
    }

    try {
      const { data: roleData, error: roleErr } = await client
        .from('admin_roles')
        .select('role')
        .eq('user_id', activeUser.id)
        .maybeSingle();

      setIsAdmin(Boolean(!roleErr && roleData));
    } catch {
      setIsAdmin(false);
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    let unsubscribe: (() => void) | undefined;

    (async () => {
      const client = await ensureSupabaseClient();
      if (!mounted) return;

      if (!client) {
        setIsConfigured(false);
        setLoading(false);
        return;
      }

      setIsConfigured(true);

      try {
        const { data } = await client.auth.getSession();
        if (!mounted) return;
        setSession(data.session ?? null);
        setUser(data.session?.user ?? null);
        await loadUserMeta(data.session?.user ?? null);
      } catch {
        // Leave user signed out if initial session retrieval fails
      } finally {
        if (mounted) setLoading(false);
      }

      const {
        data: { subscription },
      } = client.auth.onAuthStateChange((_event, nextSession) => {
        setSession(nextSession ?? null);
        setUser(nextSession?.user ?? null);
        void loadUserMeta(nextSession?.user ?? null);
      });
      unsubscribe = () => subscription.unsubscribe();
    })();

    return () => {
      mounted = false;
      unsubscribe?.();
    };
  }, [loadUserMeta]);

  const signUp = async (
    fullName: string,
    email: string,
    password: string,
    marketingConsent = false
  ): Promise<AuthActionResult> => {
    const client = await ensureSupabaseClient();
    if (!client) {
      setIsConfigured(false);
      return { error: 'Supabase is not configured yet.' };
    }
    setIsConfigured(true);

    const consentFlag = Boolean(marketingConsent);
    try {
      const { data, error } = await client.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            full_name: fullName.trim(),
            marketing_consent: consentFlag,
          },
          emailRedirectTo: `${getAuthRedirectOrigin()}/auth/callback`,
        },
      });
      if (error) return { error: error.message };
      if (data.session) {
        setSession(data.session);
        setUser(data.session.user);
        if (consentFlag) {
          try {
            await client
              .from('profiles')
              .update({
                marketing_consent: true,
                marketing_consent_updated_at: new Date().toISOString(),
              })
              .eq('id', data.session.user.id);
          } catch {
            // Optional column may not exist before SQL migration runs
          }
        }
        void loadUserMeta(data.session.user);
      }
      return {
        needsEmailConfirmation: !data.session,
      };
    } catch (err) {
      return {
        error:
          err instanceof Error
            ? err.message
            : 'Unable to reach authentication service. Please try again.',
      };
    }
  };

  const signIn = async (
    email: string,
    password: string
  ): Promise<AuthActionResult> => {
    const client = await ensureSupabaseClient();
    if (!client) {
      setIsConfigured(false);
      return { error: 'Supabase is not configured yet.' };
    }
    setIsConfigured(true);

    try {
      const { data, error } = await client.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) return { error: error.message };
      if (data.session) {
        setSession(data.session);
        setUser(data.session.user);
        void loadUserMeta(data.session.user);
      }
      return {};
    } catch (err) {
      return {
        error:
          err instanceof Error
            ? err.message
            : 'Unable to reach authentication service. Please try again.',
      };
    }
  };

  const signOut = async () => {
    const client = await ensureSupabaseClient();
    if (client) {
      try {
        await client.auth.signOut();
      } catch {
        // Always clear local session state even if network signOut fails
      }
    }
    setSession(null);
    setUser(null);
    setProfile(null);
    setIsAdmin(false);
  };

  const requestPasswordReset = async (
    email: string
  ): Promise<AuthActionResult> => {
    const client = await ensureSupabaseClient();
    if (!client) {
      setIsConfigured(false);
      return { error: 'Supabase is not configured yet.' };
    }
    setIsConfigured(true);

    try {
      const { error } = await client.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${getAuthRedirectOrigin()}/auth/callback?next=/reset-password`,
      });
      if (error) return { error: error.message };
      return {};
    } catch (err) {
      return {
        error:
          err instanceof Error
            ? err.message
            : 'Unable to send reset email right now. Please try again.',
      };
    }
  };

  const updatePassword = async (
    newPassword: string
  ): Promise<AuthActionResult> => {
    const client = await ensureSupabaseClient();
    if (!client) {
      setIsConfigured(false);
      return { error: 'Supabase is not configured yet.' };
    }
    setIsConfigured(true);

    try {
      const { error } = await client.auth.updateUser({ password: newPassword });
      if (error) return { error: error.message };
      return {};
    } catch (err) {
      return {
        error:
          err instanceof Error
            ? err.message
            : 'Unable to update password right now. Please try again.',
      };
    }
  };

  const updateProfile = async (
    fullName: string,
    phone: string
  ): Promise<AuthActionResult> => {
    const client = await ensureSupabaseClient();
    if (!client || !user) {
      return { error: 'Please sign in first.' };
    }

    try {
      const { error: authErr } = await client.auth.updateUser({
        data: { full_name: fullName.trim(), phone: phone.trim() },
      });
      if (authErr) return { error: authErr.message };

      const { error: dbErr } = await client.from('profiles').upsert({
        id: user.id,
        full_name: fullName.trim(),
        email: user.email ?? '',
        phone: phone.trim(),
        updated_at: new Date().toISOString(),
      });

      if (dbErr && dbErr.code !== '42P01' && dbErr.code !== 'PGRST205') {
        return { error: dbErr.message };
      }

      await loadUserMeta(user);
      return {};
    } catch (err) {
      return {
        error:
          err instanceof Error
            ? err.message
            : 'Unable to update profile right now. Please try again.',
      };
    }
  };

  const refreshProfile = async () => {
    await loadUserMeta(user);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        profile,
        isAdmin,
        loading,
        isConfigured,
        signUp,
        signIn,
        signOut,
        requestPasswordReset,
        updatePassword,
        updateProfile,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
