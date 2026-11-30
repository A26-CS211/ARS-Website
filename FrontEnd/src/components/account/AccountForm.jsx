import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ClipboardCheck, FileText, Package } from "lucide-react";
import { Layout } from "../layout/AppLayout.jsx";
import { Field, Pill } from "../ui/index.jsx";

export default function AccountForm({ register = false }) {
  const [notice, setNotice] = useState("");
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
              <div
                key={label}
                className="flex items-center gap-3 text-sm font-semibold text-slate-700"
              >
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-blue-50 text-blue-600">
                  <Icon size={16} />
                </span>
                {label}
              </div>
            ))}
          </div>
        </div>
        <form
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card sm:p-8"
          onSubmit={(e) => {
            e.preventDefault();
            setNotice(
              "Formulir berhasil divalidasi. Akun belum dibuat karena backend autentikasi belum terhubung.",
            );
          }}
        >
          <h2 className="font-display text-xl font-bold text-slate-900">
            {register ? "Informasi akun" : "Selamat datang kembali"}
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Portal demo · autentikasi backend belum tersedia.
          </p>
          <button
            type="button"
            className="mt-6 flex w-full items-center justify-center gap-3 rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            onClick={() =>
              setNotice("Login dengan Google belum tersedia karena OAuth belum terhubung.")
            }
          >
            <GoogleIcon />
            Lanjutkan dengan Google
          </button>
          <div className="my-5 flex items-center gap-3">
            <span className="h-px flex-1 bg-slate-200" />
            <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              atau dengan email
            </span>
            <span className="h-px flex-1 bg-slate-200" />
          </div>
          <div className="mt-6 space-y-4">
            {register && (
              <Field label="Nama lengkap">
                <input required placeholder="Nama Anda" />
              </Field>
            )}
            <Field label="Email">
              <input required type="email" placeholder="nama@perusahaan.co.id" />
            </Field>
            <Field label="Kata sandi">
              <input required type="password" minLength="8" placeholder="Minimal 8 karakter" />
            </Field>
            {register && (
              <label className="flex items-start gap-2 text-[11px] leading-5 text-slate-500">
                <input required type="checkbox" className="mt-1" />
                Saya menyetujui syarat layanan dan kebijakan privasi ARS.
              </label>
            )}
            <button className="w-full rounded-lg bg-blue-600 px-4 py-3 text-sm font-bold text-white hover:bg-blue-700">
              {register ? "Buat akun" : "Masuk"} <ArrowRight className="ml-1 inline" size={15} />
            </button>
            {notice && (
              <p
                role="status"
                className="rounded-lg bg-amber-50 p-3 text-xs leading-5 text-amber-800"
              >
                {notice}
              </p>
            )}
          </div>
          <p className="mt-5 text-center text-xs text-slate-500">
            {register ? "Sudah punya akun?" : "Belum punya akun?"}{" "}
            <Link
              className="font-bold text-blue-600 hover:underline"
              to={register ? "/login" : "/register"}
            >
              {register ? "Masuk" : "Daftar"}
            </Link>
          </p>
        </form>
      </div>
    </Layout>
  );
}

function GoogleIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 48 48" className="h-5 w-5">
      <path
        fill="#4285F4"
        d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11c-.5 2.6-2 4.8-4.3 6.3v5.2h7c4.1-3.8 6.5-9.1 6.5-15.2Z"
      />
      <path
        fill="#34A853"
        d="M24 44c5.9 0 10.8-2 14.4-5.3l-7-5.2c-1.9 1.3-4.3 2-7.4 2-5.7 0-10.5-3.8-12.2-8.8H4.6v5.4C8.2 39.2 15.5 44 24 44Z"
      />
      <path fill="#FBBC05" d="M11.8 26.7a12 12 0 0 1 0-7.4v-5.4H4.6a20 20 0 0 0 0 18.2l7.2-5.4Z" />
      <path
        fill="#EA4335"
        d="M24 9.5c3.2 0 6 1.1 8.2 3.2l6.1-6.1C34.6 3.2 29.8 1 24 1 15.5 1 8.2 5.8 4.6 13.9l7.2 5.4C13.5 14.3 18.3 9.5 24 9.5Z"
      />
    </svg>
  );
}
