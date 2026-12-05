import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { User } from '@supabase/supabase-js';
import { ui } from '@/data/ui';
import type { Localized } from './lang';
import { supabase } from './supabase';

type AuthContextValue = {
  user: User | null;
  ready: boolean;
  /** შეუძლია თუ არა ნივთების მართვა (#/admin) */
  isAdmin: boolean;
  signIn: (email: string, password: string) => Promise<Localized | null>;
  signUp: (email: string, password: string) => Promise<{ error: Localized | null; needsConfirmation: boolean }>;
  signOut: () => Promise<void>;
  favorites: Set<string>;
  toggleFavorite: (productId: string) => Promise<void>;
  authOpen: boolean;
  openAuth: () => void;
  closeAuth: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

/** Supabase-ის შეცდომები — მომხმარებლისთვის გასაგებ ტექსტად (ორ ენაზე). */
function translateError(message: string): Localized {
  const m = message.toLowerCase();
  if (m.includes('invalid login credentials')) return ui.errInvalidLogin;
  if (m.includes('email not confirmed')) return ui.errNotConfirmed;
  if (m.includes('already registered')) return ui.errAlreadyRegistered;
  if (m.includes('password should be at least')) return ui.errShortPassword;
  if (m.includes('invalid') && m.includes('email')) return ui.errInvalidEmail;
  if (m.includes('rate limit') || m.includes('too many')) return ui.errRateLimit;
  return ui.errGeneric;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [authOpen, setAuthOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  // ადმინია თუ არა — ამოწმებს ბაზა (public.is_admin).
  useEffect(() => {
    if (!user) {
      setIsAdmin(false);
      return;
    }
    let cancelled = false;
    supabase.rpc('is_admin').then(({ data, error }) => {
      if (!cancelled) setIsAdmin(!error && data === true);
    });
    return () => {
      cancelled = true;
    };
  }, [user]);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null);
      setReady(true);
    });
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  // შესვლისას რჩეულების ჩატვირთვა, გასვლისას — გასუფთავება.
  useEffect(() => {
    if (!user) {
      setFavorites(new Set());
      return;
    }
    let cancelled = false;
    supabase
      .from('favorites')
      .select('product_id')
      .then(({ data, error }) => {
        if (cancelled) return;
        if (error) console.error('რჩეულების ჩატვირთვა ვერ მოხერხდა', error);
        setFavorites(new Set((data ?? []).map((row) => row.product_id as string)));
      });
    return () => {
      cancelled = true;
    };
  }, [user]);

  const signIn = useCallback(async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return error ? translateError(error.message) : null;
  }, []);

  const signUp = useCallback(async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: window.location.origin + window.location.pathname },
    });
    if (error) return { error: translateError(error.message), needsConfirmation: false };
    return { error: null, needsConfirmation: !data.session };
  }, []);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
  }, []);

  const toggleFavorite = useCallback(
    async (productId: string) => {
      if (!user) {
        setAuthOpen(true);
        return;
      }
      const wasFavorite = favorites.has(productId);
      const update = (add: boolean) =>
        setFavorites((prev) => {
          const next = new Set(prev);
          if (add) next.add(productId);
          else next.delete(productId);
          return next;
        });

      update(!wasFavorite); // ეკრანზე მაშინვე ვაჩვენებთ
      const { error } = wasFavorite
        ? await supabase.from('favorites').delete().eq('user_id', user.id).eq('product_id', productId)
        : await supabase.from('favorites').insert({ product_id: productId });
      if (error) {
        console.error('რჩეულის შენახვა ვერ მოხერხდა', error);
        update(wasFavorite); // შეცდომისას ვაბრუნებთ
      }
    },
    [user, favorites],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      ready,
      isAdmin,
      signIn,
      signUp,
      signOut,
      favorites,
      toggleFavorite,
      authOpen,
      openAuth: () => setAuthOpen(true),
      closeAuth: () => setAuthOpen(false),
    }),
    [user, ready, isAdmin, signIn, signUp, signOut, favorites, toggleFavorite, authOpen],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
