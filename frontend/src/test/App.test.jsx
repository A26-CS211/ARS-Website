import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { MemoryRouter } from "react-router-dom";
import { AuthProvider } from "../contexts/AuthContext.jsx";
import App from "../app/App.jsx";
import { FeedbackModalProvider } from "../components/ui/FeedbackModal.jsx";

function renderApp(initialEntries) {
  return render(
    <MemoryRouter
      initialEntries={initialEntries}
      future={{
        v7_startTransition: true,
        v7_relativeSplatPath: true,
      }}
    >
      <AuthProvider>
        <FeedbackModalProvider>
          <App />
        </FeedbackModalProvider>
      </AuthProvider>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  cleanup();
});

describe("ARS application routes", () => {
  it("renders the homepage", () => {
    renderApp(["/"]);

    expect(
      screen.getByRole("heading", {
        name: "Satu partner, dua disiplin rekayasa.",
      }),
    ).toBeInTheDocument();
  });

  it("updates the slicing configuration when infill changes", () => {
    localStorage.setItem("auth_token", "test-token");
    localStorage.setItem("user", JSON.stringify({ id: 1, role: "user" }));
    renderApp(["/slicing"]);

    expect(screen.getByText("Rp 0")).toBeInTheDocument();
    expect(screen.getByText("Gyroid · 40%")).toBeInTheDocument();
    fireEvent.change(screen.getByRole("slider"), {
      target: { value: "50" },
    });

    expect(screen.getByText("Gyroid · 50%")).toBeInTheDocument();
    expect(screen.getByText("Rp 0")).toBeInTheDocument();
  });

  it("shows a not-found page for unknown routes", () => {
    renderApp(["/unknown"]);

    expect(screen.getByRole("heading", { name: "Halaman tidak ditemukan" })).toBeInTheDocument();
  });

  it("shows an honest status when Google sign-in is not configured", async () => {
    renderApp(["/register"]);

    fireEvent.click(screen.getByRole("button", { name: "Lanjutkan dengan Google" }));

    expect(await screen.findByRole("status")).toHaveTextContent(
      "Login dengan Google belum tersedia karena OAuth belum terhubung.",
    );
  });
});
