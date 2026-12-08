import React, {
  createContext,
  useContext,
  useEffect,
  useState
} from "react";

import {
  getSession,
  signOut,
  onAuthStateChange
} from "./auth.js";

import {
  Navigate,
  useLocation
} from "react-router-dom";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    const { data: listener } = onAuthStateChange(
      (_event, newSession) => {
        if (!mounted) return;

        setSession(newSession);
        setLoading(false);
      }
    );

    async function initializeAuth() {
      try {
        const currentSession = await getSession();

        if (mounted) {
          setSession(currentSession);
        }
      } catch (error) {
        console.error("Gagal memeriksa sesi:", error);
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    initializeAuth();

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const logout = async () => {
    await signOut();
    setSession(null);
  };

  const value = {
    session,
    user: session?.user ?? null,
    loading,
    isAuthenticated: Boolean(session),
    logout
  };

  return React.createElement(
    AuthContext.Provider,
    { value },
    children
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth harus digunakan di dalam AuthProvider."
    );
  }

  return context;
}

export function RequireAuth({ children }) {
  const {
    isAuthenticated,
    loading
  } = useAuth();

  const location = useLocation();

  if (loading) {
    return React.createElement(
      "div",
      { className: "app-loading" },
      React.createElement("div", {
        className: "loading-spinner"
      }),
      React.createElement(
        "p",
        null,
        "Memeriksa sesi akun..."
      )
    );
  }

  if (!isAuthenticated) {
    return React.createElement(Navigate, {
      to: "/index.html",
      replace: true,
      state: { from: location }
    });
  }

  return children;
}
