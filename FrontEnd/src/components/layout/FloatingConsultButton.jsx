import { MessageCircle } from "lucide-react";

export default function FloatingConsultButton({ onClick }) {
  return (
    <button
      onClick={onClick}
      className="group fixed bottom-6 right-6 z-50 inline-flex items-center gap-2 rounded-full bg-blue-600 p-4 text-white shadow-xl transition-all hover:bg-blue-700 hover:shadow-2xl active:scale-95"
      aria-label="Mulai konsultasi AI"
    >
      <MessageCircle size={20} className="transition-transform group-hover:rotate-12" />
      <span className="hidden sm:inline text-sm font-bold">Mulai konsultasi</span>
    </button>
  );
}