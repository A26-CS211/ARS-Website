import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import Slicing from "../pages/Slicing.jsx";

vi.mock("../components/layout/AppLayout.jsx", () => ({ Layout: ({ children }) => <div>{children}</div> }));
vi.mock("../contexts/AuthContext.jsx", () => ({ useAuth: () => ({ user: { id: 1 }, getIdToken: vi.fn().mockResolvedValue("token") }) }));
vi.mock("../components/ui/FeedbackModal.jsx", () => ({ useFeedbackModal: () => ({ showAlert: vi.fn() }) }));

it("shows the formatted OrcaSlicer print time after slicing", async () => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
    ok: true,
    json: async () => ({
      estimatedCost: 19125,
      estimatedTimeMinutes: 198,
      estimatedTimeFormatted: "3 jam 18 menit",
      filamentUsed: 42.5,
      layerCount: 842,
    }),
  }));

  render(<MemoryRouter><Slicing /></MemoryRouter>);
  const file = new File(["stl"], "bracket.stl", { type: "model/stl" });
  fireEvent.change(screen.getByLabelText(/pilih file model 3d/i), { target: { files: [file] } });
  fireEvent.click(screen.getByRole("button", { name: /mulai slicing/i }));

  expect(await screen.findByText("3 jam 18 menit")).toBeInTheDocument();
  expect(screen.getByText(/estimasi berdasarkan hasil slicing OrcaSlicer/i)).toBeInTheDocument();
});

it("requires re-slicing before adding to cart when fabrication parameters change", async () => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
    ok: true,
    json: async () => ({
      estimatedCost: 19125,
      estimatedTimeMinutes: 198,
      estimatedTimeFormatted: "3 jam 18 menit",
      filamentUsed: 42.5,
      layerCount: 842,
    }),
  }));

  render(<MemoryRouter><Slicing /></MemoryRouter>);
  const file = new File(["stl"], "bracket.stl", { type: "model/stl" });
  fireEvent.change(screen.getByLabelText(/pilih file model 3d/i), { target: { files: [file] } });
  fireEvent.click(screen.getByRole("button", { name: /mulai slicing/i }));

  expect(await screen.findByText("3 jam 18 menit")).toBeInTheDocument();
  fireEvent.change(screen.getByLabelText("Layer preset"), { target: { value: "0.08mm High Quality" } });

  expect(screen.getByText(/parameter fabrikasi berubah/i)).toBeInTheDocument();
  expect(screen.getByRole("button", { name: /slice ulang/i })).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: /tambah ke keranjang/i })).not.toBeInTheDocument();
});
