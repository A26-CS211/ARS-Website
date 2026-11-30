import { Link } from "react-router-dom";
import { ArrowRight, CircleHelp } from "lucide-react";
import { Layout } from "../components/layout/AppLayout.jsx";

export default function NotFound() {
  return (
    <Layout>
      <div className="mx-auto max-w-3xl px-4 py-24 text-center">
        <CircleHelp className="mx-auto text-blue-600" size={36} />
        <h1 className="mt-4 font-display text-3xl font-bold text-slate-900">
          Halaman tidak ditemukan
        </h1>
        <Link to="/" className="mt-5 inline-flex items-center gap-2 font-bold text-blue-600">
          Kembali ke beranda <ArrowRight size={16} />
        </Link>
      </div>
    </Layout>
  );
}
