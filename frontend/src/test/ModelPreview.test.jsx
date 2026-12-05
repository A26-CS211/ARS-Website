import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import ModelPreview from "../features/slicing/components/ModelPreview.jsx";

describe("ModelPreview", () => {
  it("shows an unsupported format message", () => {
    render(<ModelPreview file={new File(["model"], "model.obj")} />);

    expect(screen.getByText(/format file belum didukung/i)).toBeInTheDocument();
  });

  it("keeps the preview compact instead of stretching across the card", () => {
    render(<ModelPreview file={null} />);

    expect(screen.getByLabelText("Preview model 3D")).toHaveClass("h-96", "w-96");
    expect(screen.getByLabelText("Preview model 3D").parentElement).toHaveClass("h-96", "w-96");
    expect(screen.getByLabelText("Preview model 3D").parentElement?.parentElement).toHaveClass(
      "mx-auto",
      "w-96",
      "shrink-0",
    );
  });

  it("shows manual rotation controls", () => {
    render(<ModelPreview file={null} />);

    expect(screen.getByRole("button", { name: "Putar kiri" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Putar kanan" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Putar atas" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Putar bawah" })).toBeInTheDocument();
  });

  it("shows model position controls for each axis", () => {
    render(<ModelPreview file={null} />);

    expect(screen.getByRole("button", { name: "Geser X negatif" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Geser X positif" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Geser Y negatif" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Geser Y positif" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Geser Z negatif" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Geser Z positif" })).toBeInTheDocument();
  });
});
