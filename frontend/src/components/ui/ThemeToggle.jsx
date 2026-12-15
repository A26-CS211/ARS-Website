import { useState } from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "../../contexts/ThemeContext.jsx";

/*
  Theme toggle: the icon cross-fades and rotates (ars-theme-icon, see styles.css)
  only when the user actually flips the mode. On page load the icon renders
  statically — animation is keyed on the toggle counter, not on `theme`, so
  the initial mount never plays it.
*/
export default function ThemeToggle({ size = 16 }) {
  const { theme, toggleTheme } = useTheme();
  const dark = theme === "dark";
  const [flipCount, setFlipCount] = useState(0);

  const handleToggle = () => {
    setFlipCount((count) => count + 1);
    toggleTheme();
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      className="grid h-9 w-9 place-items-center rounded-lg border border-slate-200 text-slate-700 transition hover:bg-slate-50"
      aria-label={dark ? "Aktifkan mode terang" : "Aktifkan mode gelap"}
      aria-pressed={dark}
      title={dark ? "Aktifkan mode terang" : "Aktifkan mode gelap"}
    >
      <span
        key={flipCount}
        className={`grid place-items-center${flipCount > 0 ? " ars-theme-icon" : ""}`}
      >
        {dark ? <Sun size={size} /> : <Moon size={size} />}
      </span>
    </button>
  );
}
