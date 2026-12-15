import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import { ThemeProvider } from "../contexts/ThemeContext.jsx";
import Header from "../components/layout/Header.jsx";

vi.mock("../contexts/AuthContext.jsx", () => ({
  useAuth: () => ({ user: null, logout: vi.fn() }),
}));

describe("theme preference", () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute("data-theme");
  });

  afterEach(() => {
    cleanup();
    document.documentElement.removeAttribute("data-theme");
    document.documentElement.classList.remove("theme-transition");
  });

  it("toggles dark mode and persists the preference", () => {
    render(
      <MemoryRouter>
        <ThemeProvider>
          <Header />
        </ThemeProvider>
      </MemoryRouter>,
    );

    const toggle = screen.getAllByRole("button", { name: "Aktifkan mode gelap" })[0];
    fireEvent.click(toggle);

    expect(document.documentElement).toHaveAttribute("data-theme", "dark");
    expect(localStorage.getItem("ars_theme")).toBe("dark");
    expect(screen.getAllByRole("button", { name: "Aktifkan mode terang" })).toHaveLength(2);
  });

  it("restores the saved preference on the next render", () => {
    localStorage.setItem("ars_theme", "dark");

    render(
      <MemoryRouter>
        <ThemeProvider>
          <Header />
        </ThemeProvider>
      </MemoryRouter>,
    );

    expect(document.documentElement).toHaveAttribute("data-theme", "dark");
    expect(screen.getAllByRole("button", { name: "Aktifkan mode terang" })).toHaveLength(2);
  });

  it("opens a theme-transition window and closes it once the fade ends", () => {
    vi.useFakeTimers();

    render(
      <MemoryRouter>
        <ThemeProvider>
          <Header />
        </ThemeProvider>
      </MemoryRouter>,
    );

    fireEvent.click(screen.getAllByRole("button", { name: "Aktifkan mode gelap" })[0]);

    // The class is what tells styles.css to animate the theme tokens.
    expect(document.documentElement).toHaveClass("theme-transition");

    act(() => {
      vi.advanceTimersByTime(400);
    });

    expect(document.documentElement).not.toHaveClass("theme-transition");
    vi.useRealTimers();
  });
});
