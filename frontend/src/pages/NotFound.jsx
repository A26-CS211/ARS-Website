import { Link } from "react-router-dom";
import { Layout } from "../components/layout/AppLayout.jsx";

export default function NotFound() {
  return (
    <Layout>
      <div className="mx-auto max-w-3xl px-4 py-24 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2 font-mono text-xs text-slate-500">
          <span className="mark-amber h-1.5 w-1.5 rotate-45" aria-hidden="true" />
          Error 404
        </div>
        <h1 className="mt-4 font-display text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
          Halaman tidak ditemukan
        </h1>
        <p className="mt-3 max-w-prose text-sm leading-6 text-slate-600">
          Alamat yang Anda buka tidak tersedia atau sudah dipindahkan.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center rounded-[4px] border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50"
        >
          Kembali ke beranda
        </Link>
      </div>
    </Layout>
  );
}
