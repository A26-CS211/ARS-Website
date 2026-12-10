import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { expect, it, vi } from "vitest";
import Slicing from "../pages/Slicing.jsx";

vi.mock("../components/layout/AppLayout.jsx", () => ({ Layout: ({ children }) => <div>{children}</div> }));
vi.mock("../contexts/AuthContext.jsx", () => ({ useAuth: () => ({ user: { id: 1 }, getIdToken: vi.fn().mockResolvedValue("token") }) }));
vi.mock("../components/ui/FeedbackModal.jsx", () => ({ useFeedbackModal: () => ({ showAlert: vi.fn() }) }));

const apiMock = vi.hoisted(() => ({ post: vi.fn() }));

vi.mock("../lib/api.js", () => ({ default: apiMock }));

const sliceResponse = {
  estimatedCost: 19125,
  estimatedTimeMinutes: 198,
  estimatedTimeFormatted: "3 jam 18 menit",
  filamentUsed: 42.5,
  layerCount: 842,
};

it("shows the formatted OrcaSlicer print time after slicing", async () => {
  apiMock.post.mockResolvedValue({ data: sliceResponse });

  render(<MemoryRouter><Slicing /></MemoryRouter>);
  const file = new File(["stl"], "bracket.stl", { type: "model/stl" });
  fireEvent.change(screen.getByLabelText(/pilih file model 3d/i), { target: { files: [file] } });
  fireEvent.click(screen.getByRole("button", { name: /mulai slicing/i }));

  expect(await screen.findByText("3 jam 18 menit")).toBeInTheDocument();
  expect(screen.getByText(/estimasi berdasarkan hasil slicing OrcaSlicer/i)).toBeInTheDocument();
});

it("shows the selected color in the fabrication detail after slicing", async () => {
  apiMock.post.mockResolvedValue({ data: sliceResponse });

  render(<MemoryRouter><Slicing /></MemoryRouter>);
  const file = new File(["stl"], "bracket.stl", { type: "model/stl" });
  fireEvent.change(screen.getByLabelText(/pilih file model 3d/i), { target: { files: [file] } });
  fireEvent.click(screen.getByRole("button", { name: /mulai slicing/i }));

  const detail = (await screen.findByText("Detail Fabrikasi")).closest("aside");
  expect(detail).toHaveTextContent("Warna");
  expect(detail).toHaveTextContent("Black 2.0");
});

it("requires re-slicing before adding to cart when fabrication parameters change", async () => {
  apiMock.post.mockResolvedValue({ data: sliceResponse });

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

it("shows the selected color in the initial configuration summary", () => {
  render(<MemoryRouter><Slicing /></MemoryRouter>);

  const summary = screen.getByText("Ringkasan konfigurasi").parentElement.parentElement;
  expect(summary).toHaveTextContent("Warna");
  expect(summary).toHaveTextContent("Black 2.0");
});

it("saves the selected color in cart item metadata", async () => {
  apiMock.post.mockImplementation((url) => {
    if (url === "/slice") return Promise.resolve({ data: sliceResponse });
    return Promise.resolve({ data: {} });
  });

  render(<MemoryRouter><Slicing /></MemoryRouter>);
  const file = new File(["stl"], "bracket.stl", { type: "model/stl" });
  fireEvent.change(screen.getByLabelText(/pilih file model 3d/i), { target: { files: [file] } });
  fireEvent.change(screen.getByLabelText("Warna"), { target: { value: "Black 2.0" } });
  fireEvent.click(screen.getByRole("button", { name: /mulai slicing/i }));

  fireEvent.click(await screen.findByRole("button", { name: /tambah ke keranjang/i }));

  expect(apiMock.post).toHaveBeenLastCalledWith("/cart", expect.objectContaining({
    metadata: expect.objectContaining({ color: "Black 2.0" }),
  }));
});
