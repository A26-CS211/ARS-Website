import { useState } from "react";
import { useLocation } from "react-router-dom";
import Header from "./Header.jsx";
import Footer from "./Footer.jsx";
import FloatingConsultButton from "./FloatingConsultButton.jsx";
import ConsultationWidget from "./ConsultationWidget.jsx";
import { ThemeProvider } from "../../contexts/ThemeContext.jsx";

export function Layout({ children }) {
  const [consultOpen, setConsultOpen] = useState(false);
  const { pathname } = useLocation();
  return (
    <ThemeProvider>
      <div className="flex min-h-screen flex-col">
        <Header />
        {/* Keying <main> on the route restarts the ars-page-in entrance each navigation. */}
        <main key={pathname} className="ars-page-in flex-1">{children}</main>
        <Footer />
        <FloatingConsultButton onClick={() => setConsultOpen(true)} />
        <ConsultationWidget isOpen={consultOpen} onClose={() => setConsultOpen(false)} />
      </div>
    </ThemeProvider>
  );
}
