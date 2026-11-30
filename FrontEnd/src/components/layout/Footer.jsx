import { WHATSAPP_URL } from "../../constants.js";

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <span>© 2025 PT Andalan Rapi Sejahtera</span>
        <span className="font-mono">ON-PREMISE · PRECISION · TRANSPARENT</span>
        <a
          className="font-semibold text-blue-600 hover:underline"
          href={WHATSAPP_URL}
          target="_blank"
          rel="noreferrer"
        >
          Hubungi Dispatch ARS →
        </a>
      </div>
    </footer>
  );
}
