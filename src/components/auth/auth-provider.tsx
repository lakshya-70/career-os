"use client";

import * as React from "react";
import type { User as SupabaseUser } from "@supabase/supabase-js";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase/client";

const DEMO_SESSION_KEY = "career-os:demo-session";

export type AppUser = {
  id: string;
  email: string;
  name: string;
};

type SignUpResult = { needsConfirmation: boolean };

type AuthContextValue = {
  user: AppUser | null;
  loading: boolean;
  isDemo: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (name: string, email: string, password: string) => Promise<SignUpResult>;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = React.createContext<AuthContextValue | null>(null);

function mapUser(user: SupabaseUser | null | undefined): AppUser | null {
  if (!user) return null;
  const email = user.email ?? "";
  const metadataName =
    typeof user.user_metadata?.full_name === "string"
      ? user.user_metadata.full_name
      : typeof user.user_metadata?.name === "string"
        ? user.user_metadata.name
        : "";
  return {
    id: user.id,
    email,
    name: metadataName || email.split("@")[0] || "Learner",
  };
}

function demoId(email: string) {
  let hash = 0;
  for (let index = 0; index < email.length; index += 1) {
    hash = (hash * 31 + email.charCodeAt(index)) | 0;
  }
  return `demo-${Math.abs(hash).toString(36)}`;
}

function readDemoSession(): AppUser | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(DEMO_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<AppUser>;
    if (!parsed.id || !parsed.email) return null;
    return { id: parsed.id, email: parsed.email, name: parsed.name || parsed.email.split("@")[0] };
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = React.useState<AppUser | null>(null);
  const [loading, setLoading] = React.useState(true);
  const isDemo = !isSupabaseConfigured();

  React.useEffect(() => {
    const db = getSupabaseClient();

    if (!db) {
      setUser(readDemoSession());
      setLoading(false);
      return;
    }

    let active = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const isOAuthCallback =
      typeof window !== "undefined" && /[?&](code|error)=/.test(window.location.search);

    const { data: subscription } = db.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      setUser(mapUser(session?.user));
      setLoading(false);
    });

    db.auth
      .getSession()
      .then(({ data }) => {
        if (!active) return;
        if (data.session) {
          setUser(mapUser(data.session.user));
          setLoading(false);
          return;
        }
        if (isOAuthCallback) {
          // The PKCE exchange may still be in flight; give it a moment before
          // deciding the visitor is signed out.
          timer = setTimeout(() => {
            if (active) setLoading(false);
          }, 3000);
          return;
        }
        setLoading(false);
      })
      .catch(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      if (timer) clearTimeout(timer);
      subscription.subscription.unsubscribe();
    };
  }, []);

  const signIn = React.useCallback(async (email: string, password: string) => {
    const db = getSupabaseClient();
    if (!db) {
      const existing = readDemoSession();
      const session: AppUser = {
        id: existing?.id ?? demoId(email.toLowerCase()),
        email,
        name: existing?.name || email.split("@")[0],
      };
      window.localStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(session));
      setUser(session);
      return;
    }

    const { error } = await db.auth.signInWithPassword({ email, password });
    if (error) throw new Error(error.message);
  }, []);

  const signUp = React.useCallback(
    async (name: string, email: string, password: string): Promise<SignUpResult> => {
      const db = getSupabaseClient();
      if (!db) {
        const session: AppUser = {
          id: demoId(email.toLowerCase()),
          email,
          name: name || email.split("@")[0],
        };
        window.localStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(session));
        setUser(session);
        return { needsConfirmation: false };
      }

      const { data, error } = await db.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: name },
          emailRedirectTo:
            typeof window !== "undefined" ? `${window.location.origin}/dashboard` : undefined,
        },
      });
      if (error) throw new Error(error.message);
      if (data.session) setUser(mapUser(data.user));
      return { needsConfirmation: !data.session };
    },
    [],
  );

  const signInWithGoogle = React.useCallback(async () => {
    const db = getSupabaseClient();
    if (!db) {
      throw new Error(
        "Google sign-in becomes available once Supabase keys are configured. Use email sign-in for the demo.",
      );
    }
    const { error } = await db.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo:
          typeof window !== "undefined" ? `${window.location.origin}/dashboard` : undefined,
      },
    });
    if (error) throw new Error(error.message);
  }, []);

  const signOut = React.useCallback(async () => {
    const db = getSupabaseClient();
    if (db) {
      await db.auth.signOut();
    }
    if (typeof window !== "undefined") {
      window.localStorage.removeItem(DEMO_SESSION_KEY);
    }
    setUser(null);
  }, []);

  const value = React.useMemo(
    () => ({ user, loading, isDemo, signIn, signUp, signInWithGoogle, signOut }),
    [user, loading, isDemo, signIn, signUp, signInWithGoogle, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = React.useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside <AuthProvider>.");
  return context;
}
