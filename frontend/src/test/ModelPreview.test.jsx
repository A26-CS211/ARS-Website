import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import ModelPreview from "../features/slicing/components/ModelPreview.jsx";

describe("ModelPreview", () => {
  it("shows an unsupported format message", () => {
    render(<ModelPreview file={new File(["model"], "model.obj")} />);

    expect(screen.getByText(/format file belum didukung/i)).toBeInTheDocument();
  });

  it("uses a fixed, larger viewport", () => {
    render(<ModelPreview file={null} />);

    const viewport = screen.getByLabelText("Preview model 3D");
    expect(viewport).toHaveClass("h-full", "w-full");
    expect(viewport.parentElement).toHaveClass("h-[520px]", "w-[720px]", "max-w-full");
  });

  it("offers gizmo mode controls instead of manual nudge buttons", () => {
    render(<ModelPreview file={null} />);

    expect(screen.getByRole("button", { name: /pindah/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /putar/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /tegak/i })).toBeInTheDocument();

    // The old manual nudge grid was removed in favour of the 3D gizmo.
    expect(screen.queryByRole("button", { name: "Putar kiri" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Geser X positif" })).not.toBeInTheDocument();
  });

  it("shows preview colour swatches", () => {
    render(<ModelPreview file={null} />);

    expect(screen.getByRole("button", { name: "Warna Kobalt" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Warna Amber" })).toBeInTheDocument();
  });
});
