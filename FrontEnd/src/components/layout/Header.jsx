import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { Cpu, LogIn, Menu, MessageCircle, X } from "lucide-react";
import { NAV_ITEMS, WHATSAPP_URL } from "../../constants.js";

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="bg-slate-900 px-4 py-2 text-[10px] text-slate-300 sm:px-8 sm:text-[11px]">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 font-mono">
          <span className="flex items-center gap-2">
            <i className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
            Workshop Jakarta{" "}
            <b className="hidden font-medium text-white sm:inline">
              · Siap antrean slicing & rakit
            </b>
          </span>
          <a
            className="shrink-0 text-amber-400 hover:text-amber-300"
            href={WHATSAPP_URL}
            target="_blank"
            rel="noreferrer"
          >
            Dispatch ARS · +62 812-5088-7490
          </a>
        </div>
      </div>
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <Link to="/" className="flex min-w-0 items-center gap-3" aria-label="ARS beranda">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-blue-600 text-white shadow-sm">
            <Cpu size={21} />
          </span>
          <span className="min-w-0">
            <span className="block truncate font-display text-sm font-bold tracking-tight text-slate-950 sm:text-base">
              ANDALAN RAPI SEJAHTERA
            </span>
            <span className="hidden font-mono text-[10px] text-slate-500 sm:block">
              PRECISION ENGINEERING · IT OPERATIONS
            </span>
          </span>
        </Link>
        <nav className="hidden items-center gap-5 xl:flex">
          {NAV_ITEMS.slice(0, 5).map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              className={({ isActive }) =>
                `text-xs font-semibold transition-colors ${isActive ? "text-blue-600" : "text-slate-600 hover:text-blue-600"}`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="hidden items-center gap-2 sm:flex">
          <Link
            to="/login"
            className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Masuk
          </Link>
          <Link
            to="/konsultasi"
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-3.5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-blue-700"
          >
            <MessageCircle size={15} />
            Mulai konsultasi
          </Link>
        </div>
        <button
          className="rounded-lg border border-slate-200 p-2 text-slate-700 xl:hidden"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={menuOpen ? "Tutup menu" : "Buka menu"}
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>
      {menuOpen && (
        <nav className="grid gap-1 border-t border-slate-100 bg-white px-4 py-3 xl:hidden">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/"}
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold ${isActive ? "bg-blue-50 text-blue-700" : "text-slate-600 hover:bg-slate-50"}`
              }
            >
              <Icon size={17} />
              {label}
            </NavLink>
          ))}
          <Link
            to="/login"
            onClick={() => setMenuOpen(false)}
            className="mt-1 flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
          >
            <LogIn size={17} />
            Masuk
          </Link>
        </nav>
      )}
    </header>
  );
}
