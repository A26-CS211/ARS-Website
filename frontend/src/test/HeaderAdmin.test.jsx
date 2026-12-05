import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import Header from "../components/layout/Header.jsx";
import { ThemeProvider } from "../contexts/ThemeContext.jsx";

const authState = vi.hoisted(() => ({ user: null, logout: vi.fn() }));

vi.mock("../contexts/AuthContext.jsx", () => ({
  useAuth: () => authState,
}));

function renderHeader(user) {
  authState.user = user;
  return render(
    <MemoryRouter>
      <ThemeProvider>
        <Header />
      </ThemeProvider>
    </MemoryRouter>,
  );
}

describe("admin header navigation", () => {
  it("shows Admin but not Dashboard for an admin", () => {
    renderHeader({ role: "admin", name: "Admin ARS" });

    expect(screen.getAllByText("Admin")).toHaveLength(1);
    expect(screen.queryByText("Dashboard")).not.toBeInTheDocument();
    expect(screen.queryByText("Users")).not.toBeInTheDocument();
  });

  it("shows Admin and Users for a superadmin", () => {
    renderHeader({ role: "superadmin", name: "Superadmin ARS" });

    expect(screen.getAllByText("Admin")).toHaveLength(1);
    expect(screen.getAllByText("Users")).toHaveLength(1);
  });
});
