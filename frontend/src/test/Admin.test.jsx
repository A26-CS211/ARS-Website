import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Admin from "../pages/Admin.jsx";
import { FeedbackModalProvider } from "../components/ui/FeedbackModal.jsx";

function renderAdmin() {
  return render(<FeedbackModalProvider><Admin /></FeedbackModalProvider>);
}

vi.mock("../components/layout/AppLayout.jsx", () => ({
  Layout: ({ children }) => <div>{children}</div>,
}));

const authFixture = {
  user: { id: 1, role: "admin" },
  getIdToken: vi.fn().mockResolvedValue("token"),
};

vi.mock("../contexts/AuthContext.jsx", () => ({
  useAuth: () => authFixture,
}));

const orderFixture = [
  {
    id: 1,
    order_number: "ARS-1001",
    email: "customer@example.com",
    item_name: "Bracket server",
    status: "pending",
    estimated_cost: "250000",
    material: "PETG-CF",
  },
  {
    id: 2,
    order_number: "ARS-1002",
    email: "second@example.com",
    item_name: "Panel rack",
    status: "completed",
    estimated_cost: "150000",
  },
];

const sliceJobFixture = {
  id: "slice-1",
  user_id: 7,
  email: "customer@example.com",
  original_filename: "part.stl",
  output_filename: "part.gcode.3mf",
  material: "PLA",
  preset: "0.20mm",
  infill: 20,
  pattern: "grid",
};

describe("Admin dashboard order queue", () => {
  afterEach(() => {
    cleanup();
  });

  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn((url) => Promise.resolve({
      ok: true,
      json: async () => url.includes("orders")
        ? { orders: orderFixture }
        : url.includes("slices")
          ? { jobs: [sliceJobFixture] }
        : { tickets: [] },
    })));
  });

  it("filters the queue by order status", async () => {
    renderAdmin();

    expect(await screen.findByText("ARS-1001")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Selesai" }));

    expect(screen.getByText("ARS-1002")).toBeInTheDocument();
    expect(screen.queryByText("ARS-1001")).not.toBeInTheDocument();
  });

  it("shows an inspector for the selected order", async () => {
    renderAdmin();

    await waitFor(() => expect(screen.getByText("ARS-1001")).toBeInTheDocument());
    fireEvent.click(screen.getByRole("button", { name: /ARS-1001/ }));

    expect(screen.getByRole("heading", { name: "Detail order" })).toBeInTheDocument();
    const inspector = screen.getByRole("complementary", { name: "Detail order terpilih" });
    expect(within(inspector).getByText("PETG-CF")).toBeInTheDocument();
    expect(within(inspector).getByText("customer@example.com")).toBeInTheDocument();
  });

  it("deletes a slicing job after admin confirmation", async () => {
    renderAdmin();

    expect(await screen.findByText("part.gcode.3mf")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Hapus" }));
    fireEvent.click(await screen.findByRole("button", { name: "Hapus permanen" }));

    await waitFor(() => expect(fetch).toHaveBeenCalledWith(
      "http://localhost:5000/api/slices/admin/slice-1",
      expect.objectContaining({ method: "DELETE" }),
    ));
  });
});
