import { MessageCircle } from "lucide-react";

export default function FloatingConsultButton({ buttonRef, onClick }) {
  return (
    <button
      ref={buttonRef}
      type="button"
      onClick={onClick}
      className="fixed bottom-6 right-6 z-50 inline-flex items-center gap-2 rounded-[4px] border border-slate-950/20 bg-blue-600 p-4 text-white shadow-card transition-colors hover:bg-blue-700"
      aria-label="Mulai konsultasi AI"
    >
      <MessageCircle size={20} aria-hidden="true" />
      <span className="hidden sm:inline text-sm font-bold">Mulai konsultasi</span>
    </button>
  );
}
