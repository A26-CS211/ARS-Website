import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MemoryRouter } from "react-router-dom";
import App from "../app/App.jsx";

describe("ARS application routes", () => {
  it("renders the homepage", () => {
    render(
      <MemoryRouter
        initialEntries={["/"]}
        future={{
          v7_startTransition: true,
          v7_relativeSplatPath: true,
        }}
      >
        <App />
      </MemoryRouter>,
    );

    expect(
      screen.getByRole("heading", {
        name: "Satu partner, dua disiplin rekayasa.",
      }),
    ).toBeInTheDocument();
  });

  it("updates the indicative slicing estimate when infill changes", () => {
    render(
      <MemoryRouter
        initialEntries={["/slicing"]}
        future={{
          v7_startTransition: true,
          v7_relativeSplatPath: true,
        }}
      >
        <App />
      </MemoryRouter>,
    );

    expect(screen.getByText("Rp 270.000")).toBeInTheDocument();
    fireEvent.change(screen.getByRole("slider"), {
      target: { value: "50" },
    });

    expect(screen.getByText("Rp 307.500")).toBeInTheDocument();
  });

  it("shows a not-found page for unknown routes", () => {
    render(
      <MemoryRouter
        initialEntries={["/unknown"]}
        future={{
          v7_startTransition: true,
          v7_relativeSplatPath: true,
        }}
      >
        <App />
      </MemoryRouter>,
    );

    expect(screen.getByRole("heading", { name: "Halaman tidak ditemukan" })).toBeInTheDocument();
  });

  it("shows an honest status when Google sign-in is not configured", async () => {
    render(
      <MemoryRouter
        initialEntries={["/register"]}
        future={{
          v7_startTransition: true,
          v7_relativeSplatPath: true,
        }}
      >
        <App />
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Lanjutkan dengan Google" }));

    expect(await screen.findByRole("status")).toHaveTextContent(
      "Login dengan Google belum tersedia karena OAuth belum terhubung.",
    );
  });
});
