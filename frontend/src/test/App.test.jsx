import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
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
        name: "Cetak 3D dan instalasi server.",
      }),
    ).toBeInTheDocument();
  });

  it("explains ARS through concrete service commitments", () => {
    renderApp(["/"]);

    expect(
      screen.getByRole("heading", {
        name: "Layanan teknis dengan ruang lingkup yang jelas.",
      }),
    ).toBeInTheDocument();
    expect(screen.getByText("Spesifikasi disepakati tertulis"))
      .toBeInTheDocument();
    expect(screen.getByText("Biaya diketahui sebelum pekerjaan dimulai"))
      .toBeInTheDocument();
    expect(screen.getByText("Pekerjaan on-premise"))
      .toBeInTheDocument();
  });

  it("updates the slicing configuration when infill changes", () => {
    localStorage.setItem("auth_token", "test-token");
    localStorage.setItem("user", JSON.stringify({ id: 1, role: "user" }));
    renderApp(["/slicing"]);

    expect(screen.getByText("Rp 0")).toBeInTheDocument();
    expect(screen.getByText("Cubic · 15%")).toBeInTheDocument();
    fireEvent.change(screen.getByRole("slider"), {
      target: { value: "50" },
    });

    expect(screen.getByText("Cubic · 50%")).toBeInTheDocument();
    expect(screen.getByText("Rp 0")).toBeInTheDocument();
  });

  it("opens the consultation chat as a labelled dialog", () => {
    renderApp(["/"]);

    fireEvent.click(screen.getByRole("button", { name: "Mulai konsultasi AI" }));

    expect(
      screen.getByRole("dialog", { name: "ARS Tech Assistant" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("log")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Tutup konsultasi" })).toHaveFocus();
    expect(screen.getByRole("button", { name: "Kirim pesan" })).toBeInTheDocument();
    expect(screen.getByLabelText("Tulis pesan konsultasi")).toBeInTheDocument();
  });

  it("closes the consultation chat with Escape and returns focus to the trigger", async () => {
    renderApp(["/"]);

    const trigger = screen.getByRole("button", { name: "Mulai konsultasi AI" });
    fireEvent.click(trigger);
    expect(screen.getByRole("dialog")).toBeInTheDocument();

    fireEvent.keyDown(document, { key: "Escape" });

    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
    expect(trigger).toHaveFocus();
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
