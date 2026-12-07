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

import { Navigate, useLocation } from "react-router-dom";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    // Dengarkan perubahan autentikasi.
    const { data: listener } = onAuthStateChange(
      (_event, newSession) => {
        if (!mounted) return;

        setSession(newSession);
        setLoading(false);
      }
    );

    // Ambil sesi saat aplikasi pertama dibuka.
    getSession()
      .then((currentSession) => {
        if (mounted) {
          setSession(currentSession);
        }
      })
      .catch((error) => {
        console.error("Gagal memeriksa sesi:", error);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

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

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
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

/**
 * Melindungi halaman yang hanya boleh dibuka
 * oleh pengguna yang sudah login.
 */
export function RequireAuth({ children }) {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="app-loading">
        <div className="loading-spinner" />
        <p>Memeriksa sesi akun...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/index.html"
        replace
        state={{ from: location }}
      />
    );
  }

  return children;
}
