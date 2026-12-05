import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, ClipboardCheck, FileText, Package, Loader2 } from "lucide-react";
import { Layout } from "../../../components/layout/AppLayout.jsx";
import { Field, Pill } from "../../../components/ui/index.jsx";
import { useAuth } from "../../../contexts/AuthContext.jsx";
import { auth, googleProvider } from "../../../config/firebase.js";
import { signInWithPopup, createUserWithEmailAndPassword, signInWithEmailAndPassword, getIdToken, updateProfile } from "firebase/auth";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function AccountForm({ register = false }) {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
  });

  async function handleAuthSuccess(idToken, mode, fullName) {
    try {
      setNotice("Memverifikasi token...");
      const res = await fetch(`${API_URL}/auth/verify-id-token`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken, mode, ...(mode === "register" && { fullName: fullName.trim() }) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Auth failed");

      login(data.user, data.token);
      setNotice("Berhasil masuk!");
      setTimeout(() => navigate("/"), 800);
    } catch (err) {
      setNotice(err.message);
    }
  }

  async function handleGoogleSignIn() {
    if (!auth) {
      setNotice("Login dengan Google belum tersedia karena OAuth belum terhubung.");
      return;
    }

    setLoading(true);
    setNotice("");
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const idToken = await getIdToken(result.user);
      await handleAuthSuccess(idToken, register ? "register" : "login", formData.fullName);
    } catch (err) {
      setNotice(err.code === "auth/popup-closed-by-user" ? "Popup ditutup" : err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleEmailSubmit(e) {
    e.preventDefault();
    if (!auth) {
      setNotice("Autentikasi belum tersedia karena Firebase belum dikonfigurasi.");
      return;
    }

    setLoading(true);
    setNotice("");

    try {
      let idToken;
      if (register) {
        const result = await createUserWithEmailAndPassword(auth, formData.email, formData.password);
        await updateProfile(result.user, { displayName: formData.fullName });
        idToken = await getIdToken(result.user);
      } else {
        const result = await signInWithEmailAndPassword(auth, formData.email, formData.password);
        idToken = await getIdToken(result.user);
      }
      await handleAuthSuccess(idToken, register ? "register" : "login", formData.fullName);
    } catch (err) {
      const msg = err.code === "auth/email-already-in-use" ? "Email sudah terdaftar" :
                  err.code === "auth/invalid-email" ? "Email tidak valid" :
                  err.code === "auth/weak-password" ? "Password minimal 6 karakter" :
                  err.code === "auth/wrong-password" ? "Password salah" :
                  err.code === "auth/user-not-found" ? "User tidak ditemukan" : err.message;
      setNotice(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Layout>
      <div className="mx-auto grid max-w-5xl gap-8 px-4 py-12 sm:px-6 lg:grid-cols-2 lg:items-center lg:px-8">
        <div>
          <Pill>ARS CLIENT PORTAL</Pill>
          <h1 className="mt-4 font-display text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
            {register ? "Buat akun ARS" : "Masuk ke akun ARS"}
          </h1>
          <p className="mt-3 max-w-md text-sm leading-6 text-slate-500">
            Akses progres order, dokumen invoice, dan informasi penugasan teknisi dalam satu portal.
          </p>
          <div className="mt-8 space-y-3">
            {[
              ["Riwayat & tracking order", Package],
              ["Invoice dan dokumen resmi", FileText],
              ["Jadwal kunjungan teknisi", ClipboardCheck],
            ].map(([label, Icon]) => (
              <div key={label} className="flex items-center gap-3 text-sm font-semibold text-slate-700">
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-blue-50 text-blue-600">
                  <Icon size={16} />
                </span>
                {label}
              </div>
            ))}
          </div>
        </div>
        <form className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card sm:p-8" onSubmit={handleEmailSubmit}>
          <h2 className="font-display text-xl font-bold text-slate-900">
            {register ? "Informasi akun" : "Selamat datang kembali"}
          </h2>
          <p className="mt-1 text-xs text-slate-500">Masuk dengan Google atau email & password.</p>

          <button
            type="button"
            disabled={loading}
            className="mt-6 flex w-full items-center justify-center gap-3 rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
            onClick={handleGoogleSignIn}
          >
            {loading ? <Loader2 size={18} className="animate-spin" /> : (
              <svg viewBox="0 0 24 24" className="h-5 w-5">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
            )}
            {loading ? "Memproses..." : "Lanjutkan dengan Google"}
          </button>

          <div className="my-5 flex items-center gap-3">
            <span className="h-px flex-1 bg-slate-200" />
            <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">atau dengan email</span>
            <span className="h-px flex-1 bg-slate-200" />
          </div>

          <div className="mt-6 space-y-4">
            {register && (
              <Field label="Nama lengkap">
                <input
                  type="text"
                  required
                  placeholder="Nama Anda"
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  disabled={loading}
                />
              </Field>
            )}
            <Field label="Email">
              <input
                type="email"
                required
                placeholder="nama@perusahaan.co.id"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                disabled={loading}
              />
            </Field>
            <Field label="Kata sandi">
              <input
                type="password"
                required
                minLength={6}
                placeholder="Minimal 6 karakter"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                disabled={loading}
              />
            </Field>
            {register && (
              <label className="flex items-start gap-2 text-[11px] leading-5 text-slate-500">
                <input required type="checkbox" className="mt-1" disabled={loading} />
                Saya menyetujui syarat layanan dan kebijakan privasi ARS.
              </label>
            )}
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-blue-600 px-4 py-3 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? <Loader2 size={18} className="animate-spin" /> : (register ? "Buat akun" : "Masuk")}
              <ArrowRight className="ml-1 inline" size={15} />
            </button>
            {notice && (
              <p role="status" className="rounded-lg bg-amber-50 p-3 text-xs leading-5 text-amber-800">
                {notice}
              </p>
            )}
          </div>
          <p className="mt-5 text-center text-xs text-slate-500">
            {register ? "Sudah punya akun?" : "Belum punya akun?"}{" "}
            <Link className="font-bold text-blue-600 hover:underline" to={register ? "/login" : "/register"}>
              {register ? "Masuk" : "Daftar"}
            </Link>
          </p>
        </form>
      </div>
    </Layout>
  );
}
