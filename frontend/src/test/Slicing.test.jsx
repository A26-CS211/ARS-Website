import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, expect, it, vi } from "vitest";
import Slicing from "../pages/Slicing.jsx";

vi.mock("../components/layout/AppLayout.jsx", () => ({ Layout: ({ children }) => <div>{children}</div> }));
vi.mock("../contexts/AuthContext.jsx", () => ({ useAuth: () => ({ user: { id: 1 }, getIdToken: vi.fn().mockResolvedValue("token") }) }));
vi.mock("../components/ui/FeedbackModal.jsx", () => ({ useFeedbackModal: () => ({ showAlert: vi.fn() }) }));

const apiMock = vi.hoisted(() => ({ post: vi.fn() }));

vi.mock("../lib/api.js", () => ({ default: apiMock }));

beforeEach(() => {
  apiMock.post.mockReset();
});

const sliceResponse = {
  estimatedCost: 19125,
  estimatedTimeMinutes: 198,
  estimatedTimeFormatted: "3 jam 18 menit",
  filamentUsed: 42.5,
  layerCount: 842,
  modelCount: 1,
  plateCount: 1,
};

const multiSliceResponse = {
  ...sliceResponse,
  filamentUsed: 61.2,
  modelCount: 2,
  plateCount: 2,
};

const pick = (files) => {
  fireEvent.change(screen.getByLabelText(/pilih file model 3d/i), {
    target: { files },
  });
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

  const detail = (await screen.findByText("Detail cetak")).closest("aside");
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

  expect(screen.getByText(/parameter cetak berubah/i)).toBeInTheDocument();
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

it("sends every selected model in one slice request", async () => {
  apiMock.post.mockResolvedValue({ data: multiSliceResponse });

  render(<MemoryRouter><Slicing /></MemoryRouter>);
  pick([
    new File(["stl"], "base.stl", { type: "model/stl" }),
    new File(["stl"], "lid.stl", { type: "model/stl" }),
  ]);
  fireEvent.click(screen.getByRole("button", { name: /mulai slicing/i }));

  await waitFor(() => expect(apiMock.post).toHaveBeenCalled());
  const formData = apiMock.post.mock.calls[0][1];
  expect(formData.getAll("files").map((file) => file.name)).toEqual(["base.stl", "lid.stl"]);
});

it("lists every selected model and lets one be removed", () => {
  render(<MemoryRouter><Slicing /></MemoryRouter>);
  pick([
    new File(["stl"], "base.stl", { type: "model/stl" }),
    new File(["stl"], "lid.stl", { type: "model/stl" }),
  ]);

  const list = screen.getByRole("list", { name: /daftar model/i });
  expect(list).toHaveTextContent("base.stl");
  expect(list).toHaveTextContent("lid.stl");

  fireEvent.click(screen.getByRole("button", { name: /hapus base.stl/i }));

  expect(screen.getByRole("list", { name: /daftar model/i })).not.toHaveTextContent("base.stl");
  expect(screen.getByRole("list", { name: /daftar model/i })).toHaveTextContent("lid.stl");
});

it("reports the plate count and warns when the models need more than one plate", async () => {
  apiMock.post.mockResolvedValue({ data: multiSliceResponse });

  render(<MemoryRouter><Slicing /></MemoryRouter>);
  pick([new File(["stl"], "base.stl", { type: "model/stl" })]);
  fireEvent.click(screen.getByRole("button", { name: /mulai slicing/i }));

  const detail = (await screen.findByText("Detail cetak")).closest("aside");
  expect(detail).toHaveTextContent("Jumlah plate");
  expect(detail).toHaveTextContent("2 plate");
  expect(detail).toHaveTextContent(/model tidak muat dalam satu plate/i);
});

it("refuses more than ten models instead of slicing a partial set", () => {
  render(<MemoryRouter><Slicing /></MemoryRouter>);
  pick(
    Array.from({ length: 11 }, (_, index) => new File(["stl"], `part-${index}.stl`, { type: "model/stl" })),
  );

  expect(screen.getByText(/maksimal 10 model/i)).toBeInTheDocument();
  expect(screen.queryByRole("list", { name: /daftar model/i })).not.toBeInTheDocument();
  expect(screen.getByRole("button", { name: /mulai slicing/i })).toBeDisabled();
});

it("keeps the current selection when more models would exceed the limit", () => {
  render(<MemoryRouter><Slicing /></MemoryRouter>);
  pick([new File(["stl"], "base.stl", { type: "model/stl" })]);
  pick(
    Array.from({ length: 10 }, (_, index) => new File(["stl"], `extra-${index}.stl`, { type: "model/stl" })),
  );

  expect(screen.getByText(/maksimal 10 model/i)).toBeInTheDocument();
  const list = screen.getByRole("list", { name: /daftar model/i });
  expect(list).toHaveTextContent("base.stl");
  expect(list).not.toHaveTextContent("extra-0.stl");
});

it("records the whole model set in cart item metadata", async () => {
  apiMock.post.mockImplementation((url) => {
    if (url === "/slice") return Promise.resolve({ data: multiSliceResponse });
    return Promise.resolve({ data: {} });
  });

  render(<MemoryRouter><Slicing /></MemoryRouter>);
  pick([
    new File(["stl"], "base.stl", { type: "model/stl" }),
    new File(["stl"], "lid.stl", { type: "model/stl" }),
  ]);
  fireEvent.click(screen.getByRole("button", { name: /mulai slicing/i }));
  fireEvent.click(await screen.findByRole("button", { name: /tambah ke keranjang/i }));

  expect(apiMock.post).toHaveBeenLastCalledWith("/cart", expect.objectContaining({
    item_name: "base.stl +1",
    metadata: expect.objectContaining({
      model_count: 2,
      plate_count: 2,
      file_names: ["base.stl", "lid.stl"],
    }),
  }));
});
