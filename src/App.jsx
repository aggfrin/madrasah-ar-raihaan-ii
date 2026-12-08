import React, { useState } from "react";
import {
  Routes,
  Route,
  Navigate,
  Link,
  useNavigate
} from "react-router-dom";

import { signIn, signUp } from "../js/auth.js";
import { RequireAuth } from "../js/app.js";

import MentorDashboard from "./pages/MentorDashboard.jsx";

function Brand() {
  return (
    <div className="brand">
      <div className="brand-logo">AR</div>
      <p className="brand-subtitle">MADRASAH DINIYAH</p>
      <h1>Ar-Raihaan II</h1>
      <div className="gold-line" />
      <p className="brand-description">
        Sistem Informasi Akademik Madrasah
      </p>
    </div>
  );
}

function Footer() {
  return (
    <footer>
      MADRASAH AR-RAIHAAN II
      <br />
      Desa Sukaraya · Karangbahagia
    </footer>
  );
}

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
      setMessage(error.message || "Login gagal. Periksa akun Anda.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="login-page">
      <section className="login-container">
        <Brand />

        <form className="login-card" onSubmit={handleLogin}>
          <h2>Selamat Datang</h2>
          <p className="muted">Silakan masuk ke akun Anda</p>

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
            <p className="message" role="alert">{message}</p>
          )}

          <button
            type="submit"
            className="login-submit"
            disabled={loading}
          >
            {loading ? "Memeriksa akun..." : "Masuk"}
          </button>

          <p className="muted" style={{ textAlign: "center", marginTop: 18 }}>
            Belum memiliki akun?{" "}
            <Link to="/daftar">Daftar Akun</Link>
          </p>

          <p style={{ textAlign: "center", marginTop: 12 }}>
            <Link to="/pengunjung">Lihat sebagai Pengunjung</Link>
          </p>
        </form>

        <Footer />
      </section>
    </main>
  );
}

function RegisterPage() {
  const navigate = useNavigate();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [accountType, setAccountType] = useState("parent");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);

  async function handleRegister(event) {
    event.preventDefault();
    setMessage("");

    if (password.length < 6) {
      setMessage("Kata sandi minimal 6 karakter.");
      return;
    }

    if (password !== confirmPassword) {
      setMessage("Konfirmasi kata sandi tidak cocok.");
      return;
    }

    setLoading(true);

    try {
      await signUp({
        fullName,
        email,
        password,
        accountType
      });

      setSuccess(true);
    } catch (error) {
      console.error("Registration error:", error);
      setMessage(error.message || "Pendaftaran gagal.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="login-page">
      <section className="login-container">
        <Brand />

        <form className="login-card" onSubmit={handleRegister}>
          <h2>Daftar Akun</h2>
          <p className="muted">
            Buat akun untuk mengakses sistem madrasah
          </p>

          {success ? (
            <div>
              <p className="message">
                Pendaftaran berhasil. Silakan periksa email Anda
                dan klik tautan konfirmasi sebelum masuk.
              </p>

              <button
                type="button"
                className="login-submit"
                onClick={() => navigate("/")}
              >
                Kembali ke Login
              </button>
            </div>
          ) : (
            <>
              <label htmlFor="fullName">Nama Lengkap</label>
              <input
                id="fullName"
                type="text"
                placeholder="Masukkan nama lengkap"
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                autoComplete="name"
                required
              />

              <label htmlFor="accountType">Daftar Sebagai</label>
              <select
                id="accountType"
                value={accountType}
                onChange={(event) => setAccountType(event.target.value)}
                required
              >
                <option value="parent">Orang Tua / Wali</option>
                <option value="student">Santri</option>
              </select>

              <label htmlFor="registerEmail">Email</label>
              <input
                id="registerEmail"
                type="email"
                placeholder="Masukkan email aktif"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="email"
                required
              />

              <label htmlFor="registerPassword">Kata Sandi</label>
              <input
                id="registerPassword"
                type="password"
                placeholder="Minimal 6 karakter"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="new-password"
                required
              />

              <label htmlFor="confirmPassword">
                Ulangi Kata Sandi
              </label>
              <input
                id="confirmPassword"
                type="password"
                placeholder="Masukkan ulang kata sandi"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                autoComplete="new-password"
                required
              />

              {message && (
                <p className="message" role="alert">{message}</p>
              )}

              <button
                type="submit"
                className="login-submit"
                disabled={loading}
              >
                {loading ? "Mendaftarkan..." : "Buat Akun"}
              </button>
            </>
          )}

          <p style={{ textAlign: "center", marginTop: 18 }}>
            Sudah memiliki akun? <Link to="/">Masuk</Link>
          </p>
        </form>

        <Footer />
      </section>
    </main>
  );
}

function ProtectedMentorDashboard() {
  return (
    <RequireAuth>
      <MentorDashboard />
    </RequireAuth>
  );
}

function VisitorPage() {
  return (
    <main className="login-page">
      <section className="login-container">
        <Brand />

        <div className="login-card">
          <h2>Selamat Datang</h2>
          <p className="muted">
            Anda sedang melihat halaman sebagai pengunjung.
          </p>

          <p>
            MADRASAH AR-RAIHAAN II
          </p>

          <p className="muted">
            Informasi akademik dan layanan madrasah akan
            tersedia di halaman ini.
          </p>

          <Link to="/" className="login-submit" style={{
            display: "block",
            textAlign: "center",
            textDecoration: "none",
            marginTop: 20
          }}>
            Kembali ke Login
          </Link>
        </div>

        <Footer />
      </section>
    </main>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LoginPage />} />
      <Route path="/index.html" element={<LoginPage />} />
      <Route path="/daftar" element={<RegisterPage />} />
      <Route path="/pengunjung" element={<VisitorPage />} />
      <Route
        path="/dashboard"
        element={<ProtectedMentorDashboard />}
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
