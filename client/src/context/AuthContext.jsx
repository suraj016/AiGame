import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { supabase } from "../lib/supabaseClient.js";

const LEGACY_USERS = "aigame_auth_users";
const LEGACY_SESSION = "aigame_auth_session";

const AuthContext = createContext(null);

function mapUser(authUser) {
  if (!authUser) return null;
  const email = authUser.email ?? "";
  return {
    id: authUser.id,
    email,
    displayName:
      authUser.user_metadata?.display_name ||
      email.split("@")[0] ||
      "Player",
  };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      localStorage.removeItem(LEGACY_USERS);
      localStorage.removeItem(LEGACY_SESSION);
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return undefined;
    }

    let cancelled = false;
    const SESSION_WAIT_MS = 12_000;

    function finishLoading() {
      if (cancelled) return;
      setLoading(false);
    }

    const timeoutId = window.setTimeout(() => {
      console.warn(
        "[auth] Supabase getSession is taking too long — check network and VITE_SUPABASE_URL in client/.env"
      );
      finishLoading();
    }, SESSION_WAIT_MS);

    supabase.auth
      .getSession()
      .then(({ data: { session: s }, error }) => {
        if (cancelled) return;
        if (error) {
          console.error("[auth] getSession error:", error.message);
          setSession(null);
          setUser(null);
        } else {
          setSession(s);
          setUser(mapUser(s?.user ?? null));
        }
      })
      .catch((err) => {
        if (cancelled) return;
        console.error("[auth] getSession failed:", err);
        setSession(null);
        setUser(null);
      })
      .finally(() => {
        window.clearTimeout(timeoutId);
        finishLoading();
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s);
      setUser(mapUser(s?.user ?? null));
    });

    return () => {
      cancelled = true;
      window.clearTimeout(timeoutId);
      subscription.unsubscribe();
    };
  }, []);

  const signup = useCallback(async (email, password, displayName) => {
    if (!supabase) {
      return { ok: false, error: "Supabase is not configured in client/.env." };
    }
    const normalized = email.trim().toLowerCase();
    if (!normalized || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
      return { ok: false, error: "Enter a valid email address." };
    }
    if (password.length < 6) {
      return { ok: false, error: "Password must be at least 6 characters." };
    }

    const name = (displayName || "").trim();
    const { data, error } = await supabase.auth.signUp({
      email: normalized,
      password,
      options: {
        data: {
          display_name: name || undefined,
        },
      },
    });

    if (error) {
      return { ok: false, error: error.message };
    }

    if (!data.session) {
      return { ok: true, needsEmailConfirmation: true };
    }

    return { ok: true };
  }, []);

  const login = useCallback(async (email, password) => {
    if (!supabase) {
      return { ok: false, error: "Supabase is not configured in client/.env." };
    }
    const normalized = email.trim().toLowerCase();
    if (!normalized || !password) {
      return { ok: false, error: "Enter your email and password." };
    }

    const { error } = await supabase.auth.signInWithPassword({
      email: normalized,
      password,
    });

    if (error) {
      return { ok: false, error: error.message };
    }
    return { ok: true };
  }, []);

  const logout = useCallback(async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setUser(null);
    setSession(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      session,
      loading,
      login,
      signup,
      logout,
      isAuthenticated: Boolean(user?.email),
      accessToken: session?.access_token ?? null,
    }),
    [user, session, loading, login, signup, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}
