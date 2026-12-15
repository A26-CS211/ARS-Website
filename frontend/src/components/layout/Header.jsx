import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { ChevronDown, LogIn, LogOut, Menu, Shield, User, Users, X } from "lucide-react";
import { NAV_ITEMS } from "../../app/constants.js";
import { useAuth } from "../../contexts/AuthContext.jsx";
import ThemeToggle from "../ui/ThemeToggle.jsx";

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileNavMounted, setMobileNavMounted] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const userMenuRef = useRef(null);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const isAdmin = user && ["admin", "superadmin"].includes(user.role);
  const isSuperadmin = user?.role === "superadmin";

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const closeUserMenu = () => setUserMenuOpen(false);

  // Mount the mobile nav one frame before opening so the 0fr→1fr expansion
  // transition can run; it then stays mounted so closing animates too.
  const toggleMenu = () => {
    if (menuOpen) {
      setMenuOpen(false);
    } else {
      setMobileNavMounted(true);
      requestAnimationFrame(() => requestAnimationFrame(() => setMenuOpen(true)));
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate("/");
    setMenuOpen(false);
    setUserMenuOpen(false);
  };

  return (
    <header className={`site-header sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur${scrolled ? " header-scrolled" : ""}`}>
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <Link to="/" className="flex min-w-0 items-center gap-2.5" aria-label="ARS beranda">
          <img
            src="/ARS_Logo.png"
            alt="Logo ARS"
            width={36}
            height={36}
            className="h-9 w-auto shrink-0"
          />
          <span className="hidden min-w-0 sm:block">
            <span className="block truncate font-display text-sm font-bold tracking-tight text-slate-950 sm:text-base">
              ANDALAN RAPI SEJAHTERA
            </span>
            <span className="hidden font-mono text-[10px] text-slate-500 sm:block">
              Cetak 3D presisi — Server onsite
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
                `nav-link text-xs font-semibold transition-colors ${isActive ? "nav-link-active text-blue-600" : "text-slate-600 hover:text-blue-600"}`
              }
            >
              {item.label}
            </NavLink>
          ))}
          {isAdmin && (
            <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50/70 p-1">
              <span className="px-2 text-[10px] font-bold text-slate-400">Kelola</span>
              <NavLink
                to="/admin"
                className={({ isActive }) =>
                  `flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors ${isActive ? "bg-white text-blue-700 shadow-sm" : "text-slate-600 hover:bg-white hover:text-blue-600"}`
                }
              >
                <Shield size={13} />
                Admin
              </NavLink>
              {isSuperadmin && (
                <NavLink
                  to="/users"
                  className={({ isActive }) =>
                    `flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors ${isActive ? "bg-white text-blue-700 shadow-sm" : "text-slate-600 hover:bg-white hover:text-blue-600"}`
                  }
                >
                  <Users size={13} />
                  Users
                </NavLink>
              )}
            </div>
          )}
        </nav>
        {/* One right-hand cluster: the toolbar and the menu button stay together
            instead of justify-between flinging the button to the far edge. */}
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="hidden items-center gap-3 sm:flex">
            <ThemeToggle size={16} />
            {user ? (
              <div ref={userMenuRef} className="relative">
                <button
                  type="button"
                  onClick={() => setUserMenuOpen((open) => !open)}
                  className={`inline-flex h-9 items-center gap-2 rounded-lg border px-3 transition ${userMenuOpen ? "border-blue-200 bg-blue-50 text-blue-700" : "border-slate-200 text-slate-700 hover:bg-slate-50"}`}
                  aria-haspopup="menu"
                  aria-expanded={userMenuOpen}
                >
                  <User size={14} className={userMenuOpen ? "text-blue-600" : "text-slate-500"} />
                  <span className="text-xs font-semibold">
                    {user.name || user.email}
                  </span>
                  <ChevronDown size={14} className={`transition-transform ${userMenuOpen ? "rotate-180" : ""}`} />
                </button>
                {userMenuOpen && (
                  <div
                    role="menu"
                    className="ars-menu-in absolute right-0 mt-2 w-52 origin-top-right overflow-hidden rounded-[4px] border border-slate-200 bg-white py-1.5 shadow-card"
                  >
                    <Link
                      to="/profile?tab=overview"
                      onClick={closeUserMenu}
                      role="menuitem"
                      className="flex items-center gap-2.5 px-3.5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-blue-50 hover:text-blue-700"
                    >
                      <User size={15} className="text-slate-500" />
                      Profil Saya
                    </Link>
                    <button
                      onClick={handleLogout}
                      role="menuitem"
                      className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                    >
                      <LogOut size={15} className="text-slate-500" />
                      Keluar
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/login"
                className="inline-flex h-9 items-center rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Masuk
              </Link>
            )}
          </div>
          {/* The inline nav starts at xl, so the button must stay available all
              the way up to xl — it used to stop at sm and left 640–1279px with
              no navigation at all. */}
          <div className="flex items-center gap-2 xl:hidden">
            <button
              className="grid h-9 w-9 place-items-center rounded-lg border border-slate-200 text-slate-700 transition hover:bg-slate-50"
              onClick={toggleMenu}
              aria-label={menuOpen ? "Tutup menu" : "Buka menu"}
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
            {/* Below sm the toolbar group is hidden, so this is the only toggle. */}
            <div className="sm:hidden">
              <ThemeToggle size={18} />
            </div>
          </div>
        </div>
      </div>
      {mobileNavMounted && (
      <div className={`mobile-nav xl:hidden${menuOpen ? " open" : ""}`}>
        <nav className="grid gap-1.5 border-t border-slate-100 bg-white px-4 py-4 sm:px-6">
          {NAV_ITEMS.filter(({ to }) => to !== "/admin").map(({ to, label, icon: Icon }) => (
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
          {isAdmin && (
            <div className="mt-2 border-t border-slate-100 pt-2">
              <p className="px-3 pb-1 text-[10px] font-bold text-slate-400">Kelola</p>
              <NavLink
                to="/admin"
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold ${isActive ? "bg-blue-50 text-blue-700" : "text-slate-600 hover:bg-slate-50"}`
                }
              >
                <Shield size={17} />
                Admin
              </NavLink>
              {isSuperadmin && (
                <NavLink
                  to="/users"
                  onClick={() => setMenuOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold ${isActive ? "bg-blue-50 text-blue-700" : "text-slate-600 hover:bg-slate-50"}`
                  }
                >
                  <Users size={17} />
                  Users
                </NavLink>
              )}
            </div>
          )}
          {user ? (
            <>
              <Link
                to="/profile?tab=overview"
                onClick={() => setMenuOpen(false)}
                className="mt-1 flex items-center gap-3 rounded-lg bg-slate-50 px-3 py-2.5 text-slate-700 transition hover:bg-blue-50 hover:text-blue-700"
              >
                <User size={17} className="text-slate-500" />
                <span className="text-sm font-semibold">Profil Saya</span>
                <span className="ml-auto max-w-[11rem] truncate text-xs text-slate-500">
                  {user.name || user.email}
                </span>
              </Link>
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
      </div>
      )}
    </header>
  );
}
