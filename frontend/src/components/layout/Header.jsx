import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { Cpu, LogIn, LogOut, Menu, User, X } from "lucide-react";
import { NAV_ITEMS } from "../../app/constants.js";
import { useAuth } from "../../contexts/AuthContext.jsx";

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/");
    setMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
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
          {user && (
            <NavLink
              to={["admin", "superadmin"].includes(user.role) ? "/admin" : "/dashboard"}
              className={({ isActive }) =>
                `text-xs font-semibold transition-colors ${isActive ? "text-blue-600" : "text-slate-600 hover:text-blue-600"}`
              }
            >
              {["admin", "superadmin"].includes(user.role) ? "Admin" : "Dashboard"}
            </NavLink>
          )}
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
          {user?.role === "superadmin" && (
            <NavLink
              to="/users"
              className={({ isActive }) =>
                `text-xs font-semibold transition-colors ${isActive ? "text-blue-600" : "text-slate-600 hover:text-blue-600"}`
              }
            >
              Users
            </NavLink>
          )}
        </nav>
        <div className="hidden items-center gap-2 sm:flex">
          {user ? (
            <>
              <div className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2">
                <User size={14} className="text-slate-500" />
                <span className="text-xs font-semibold text-slate-700">{user.name || user.email}</span>
              </div>
              <button
                onClick={handleLogout}
                className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Keluar
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Masuk
            </Link>
          )}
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
          {user ? (
            <>
              <div className="mt-1 flex items-center gap-3 rounded-lg bg-slate-50 px-3 py-2.5">
                <User size={17} className="text-slate-500" />
                <span className="text-sm font-semibold text-slate-700">{user.name || user.email}</span>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                <LogOut size={17} />
                Keluar
              </button>
            </>
          ) : (
            <Link
              to="/login"
              onClick={() => setMenuOpen(false)}
              className="mt-1 flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
              <LogIn size={17} />
              Masuk
            </Link>
          )}
        </nav>
      )}
    </header>
  );
}
