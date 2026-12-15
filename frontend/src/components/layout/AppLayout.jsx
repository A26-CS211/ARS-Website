import { useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import Header from "./Header.jsx";
import Footer from "./Footer.jsx";
import FloatingConsultButton from "./FloatingConsultButton.jsx";
import ConsultationWidget from "./ConsultationWidget.jsx";
import { ThemeProvider } from "../../contexts/ThemeContext.jsx";

export function Layout({ children }) {
  const [consultOpen, setConsultOpen] = useState(false);
  const consultTriggerRef = useRef(null);
  const { pathname } = useLocation();

  // Both the close button and Escape end here, so keyboard focus always lands
  // back on the button that opened the panel.
  function closeConsult() {
    setConsultOpen(false);
    consultTriggerRef.current?.focus();
  }

  return (
    <ThemeProvider>
      <div className="flex min-h-screen flex-col">
        <a
          href="#main-content"
          className="fixed left-4 top-4 z-[60] -translate-y-24 rounded-[4px] bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-card focus:translate-y-0"
        >
          Lewati ke konten utama
        </a>
        <Header />
        {/* Keying <main> on the route restarts the ars-page-in entrance each navigation. */}
        <main id="main-content" tabIndex={-1} key={pathname} className="ars-page-in flex-1 outline-none">{children}</main>
        <Footer />
        <FloatingConsultButton buttonRef={consultTriggerRef} onClick={() => setConsultOpen(true)} />
        <ConsultationWidget isOpen={consultOpen} onClose={closeConsult} />
      </div>
    </ThemeProvider>
  );
}
