import { createContext, useContext, useState } from "react";
import { AlertCircle, CheckCircle2, Info, X, XCircle } from "lucide-react";

const FeedbackModalContext = createContext(null);

const ICONS = {
  error: XCircle,
  info: Info,
  success: CheckCircle2,
  warning: AlertCircle,
};

const ACCENT_CLASSES = {
  error: "bg-red-50 text-red-600",
  info: "bg-blue-50 text-blue-600",
  success: "bg-emerald-50 text-emerald-600",
  warning: "bg-amber-50 text-amber-600",
};

export function FeedbackModalProvider({ children }) {
  const [modal, setModal] = useState(null);
  const [closing, setClosing] = useState(false);

  const closeModal = (result) => {
    if (closing) return;
    setClosing(true);
    window.setTimeout(() => {
      modal?.resolve?.(result);
      setModal(null);
      setClosing(false);
    }, 140);
  };

  const showAlert = (message, options = {}) => {
    setModal({
      type: "alert",
      message,
      title: options.title || "Informasi",
      variant: options.type || "info",
      closeLabel: options.closeLabel || "Tutup",
      resolve: options.resolve,
    });
  };

  const showConfirm = (message, options = {}) =>
    new Promise((resolve) => {
      setModal({
        type: "confirm",
        message,
        title: options.title || "Konfirmasi",
        variant: options.type || "warning",
        confirmLabel: options.confirmLabel || "Ya",
        resolve,
      });
    });

  const Icon = ICONS[modal?.variant] || Info;

  return (
    <FeedbackModalContext.Provider value={{ showAlert, showConfirm }}>
      {children}
      {modal && (
        <div className={`fixed inset-0 z-[100] grid place-items-center bg-slate-950/50 p-4 backdrop-blur-sm ${closing ? "ars-overlay-out" : "ars-overlay-in"}`}>
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="feedback-modal-title"
            className={`w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl ${closing ? "ars-modal-out" : "ars-modal-in"}`}
          >
            <div className="flex items-start gap-4">
              <span
                className={`grid h-10 w-10 shrink-0 place-items-center rounded-full ${ACCENT_CLASSES[modal.variant]}`}
              >
                <Icon size={20} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-4">
                  <h2
                    id="feedback-modal-title"
                    className="font-display text-lg font-bold text-slate-900"
                  >
                    {modal.title}
                  </h2>
                  <button
                    type="button"
                    onClick={() => closeModal(false)}
                    aria-label="Tutup dialog"
                    className="-mr-2 -mt-2 rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                  >
                    <X size={18} />
                  </button>
                </div>
                <p className="mt-2 text-sm leading-6 text-slate-600">{modal.message}</p>
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              {modal.type === "confirm" && (
                <button
                  type="button"
                  onClick={() => closeModal(false)}
                  className="rounded-[4px] border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50"
                >
                  Batal
                </button>
              )}
              <button
                type="button"
                onClick={() => closeModal(modal.type === "confirm" ? true : undefined)}
                className="btn-industrial rounded-[4px] bg-blue-600 px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-blue-700"
              >
                {modal.type === "confirm" ? modal.confirmLabel : modal.closeLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </FeedbackModalContext.Provider>
  );
}

export function useFeedbackModal() {
  const context = useContext(FeedbackModalContext);
  if (!context) throw new Error("useFeedbackModal harus digunakan di dalam FeedbackModalProvider");
  return context;
}
