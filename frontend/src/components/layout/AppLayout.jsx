import { useState } from "react";
import Header from "./Header.jsx";
import Footer from "./Footer.jsx";
import FloatingConsultButton from "./FloatingConsultButton.jsx";
import ConsultationWidget from "./ConsultationWidget.jsx";
import { ThemeProvider } from "../../contexts/ThemeContext.jsx";

export function Layout({ children }) {
  const [consultOpen, setConsultOpen] = useState(false);
  return (
    <ThemeProvider>
      <div className="flex min-h-screen flex-col">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
        <FloatingConsultButton onClick={() => setConsultOpen(true)} />
        <ConsultationWidget isOpen={consultOpen} onClose={() => setConsultOpen(false)} />
      </div>
    </ThemeProvider>
  );
}
