import React, { useState } from "react";
import { Routes, Route, Navigate } from "react-router-dom";

import { signIn } from "../js/auth.js";
import { RequireAuth } from "../js/app.js";

function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function handleLogin(event) {
    event.preventDefault();

    if (!email.trim() || !password) {
      setMessage("Email dan kata sandi wajib diisi.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const result = await signIn(email, password);

      window.location.replace(result.destination);
    } catch (error) {
      console.error("Login error:", error);
      setMessage(
        error.message || "Login gagal. Periksa akun Anda."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="login-page">
      <section className="login-container">
        <div className="brand">
          <div className="brand-logo">AR</div>

          <p className="brand-subtitle">
            MADRASAH DINIYAH
          </p>

          <h1>Ar-Raihaan II</h1>

          <div className="gold-line" />

          <p className="brand-description">
            Sistem Informasi Akademik Madrasah
          </p>
        </div>

        <form className="login-card" onSubmit={handleLogin}>
          <h2>Selamat Datang</h2>

          <p className="muted">
            Silakan masuk ke akun Anda
          </p>

          <label htmlFor="email">Email</label>

          <input
            id="email"
            type="email"
            placeholder="Masukkan email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            autoComplete="username"
            required
          />

          <label htmlFor="password">Kata Sandi</label>

          <input
            id="password"
            type="password"
            placeholder="Masukkan kata sandi"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="current-password"
            required
          />

          {message && (
            <p className="message" role="alert">
              {message}
            </p>
          )}

          <button
            type="submit"
            className="login-submit"
            disabled={loading}
          >
            {loading ? "Memeriksa akun..." : "Masuk"}
          </button>
        </form>

        <footer>
          MADRASAH AR-RAIHAAN II
          <br />
          Desa Sukaraya · Karangbahagia
        </footer>
      </section>
    </main>
  );
}

function DashboardPage() {
  return (
    <RequireAuth>
      <main className="dashboard">
        <h1>MADRASAH AR-RAIHAAN II</h1>
        <p>Selamat datang di sistem informasi madrasah.</p>
      </main>
    </RequireAuth>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LoginPage />} />
      <Route path="/index.html" element={<LoginPage />} />

      <Route
        path="/dashboard"
        element={<DashboardPage />}
      />

      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />
    </Routes>
  );
}
