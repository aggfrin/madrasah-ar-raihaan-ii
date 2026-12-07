import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";

import { RequireAuth } from "../js/app.js";

function LoginPage() {
  return (
    <main className="login-page">
      <section className="login-container">
        <div className="brand">
          <div className="brand-logo">AR</div>
          <p className="brand-subtitle">MADRASAH DINIYAH</p>
          <h1>Ar-Raihaan II</h1>
          <div className="gold-line" />
          <p className="brand-description">
            Sistem Informasi Akademik Madrasah
          </p>
        </div>

        <div className="login-card">
          <h2>Selamat Datang</h2>
          <p className="muted">
            Silakan masuk ke akun Anda
          </p>

          <p>
            Form login akan kita integrasikan pada tahap berikutnya.
          </p>
        </div>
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
