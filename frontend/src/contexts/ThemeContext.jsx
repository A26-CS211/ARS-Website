import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

const THEME_STORAGE_KEY = "ars_theme";
const THEME_COLOR = { light: "#eef1f6", dark: "#101524" };
const ThemeContext = createContext(null);

function readStoredTheme() {
  try {
    const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
    return savedTheme === "light" || savedTheme === "dark" ? savedTheme : null;
  } catch {
    // localStorage can throw in private mode / when storage is blocked.
    return null;
  }
}

function getSystemTheme() {
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function getInitialTheme() {
  // index.html already resolved the theme before paint; mirror the same order here.
  const storedTheme = readStoredTheme();
  if (storedTheme) return storedTheme;

  const attributeTheme = document.documentElement.getAttribute("data-theme");
  if (attributeTheme === "light" || attributeTheme === "dark") return attributeTheme;

  return getSystemTheme();
}

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", THEME_COLOR[theme]);
}

/*
  Wrap the theme swap in a `theme-transition` window so every surface, hairline,
  gradient and text colour animates together (see styles.css). The class is
  removed after the transition duration so it never interferes with
  hover/interaction timing. Keep this in sync with --theme-duration.
*/
const THEME_TRANSITION_MS = 320;

function scheduleThemeTransition() {
  const root = document.documentElement;
  root.classList.add("theme-transition");
  window.setTimeout(() => root.classList.remove("theme-transition"), THEME_TRANSITION_MS + 60);
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(getInitialTheme);

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  const toggleTheme = useCallback(() => {
    scheduleThemeTransition();
    setTheme((currentTheme) => {
      const nextTheme = currentTheme === "dark" ? "light" : "dark";
      try {
        localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
      } catch {
        // Preference is not persisted, but the current session still switches.
      }
      return nextTheme;
    });
  }, []);

  const value = useMemo(() => ({ theme, toggleTheme }), [theme, toggleTheme]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme harus digunakan di dalam ThemeProvider");
  return context;
}
