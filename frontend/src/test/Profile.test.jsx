import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Profile from "../pages/Profile.jsx";

const apiMock = vi.hoisted(() => ({ get: vi.fn(), showAlert: vi.fn(), showConfirm: vi.fn() }));
const testUser = { id: 1, name: "Test User", email: "test@example.com" };

vi.mock("../components/layout/AppLayout.jsx", () => ({
  Layout: ({ children }) => <div>{children}</div>,
}));

vi.mock("../contexts/AuthContext.jsx", () => ({
  useAuth: () => ({ user: testUser }),
}));

vi.mock("../lib/api.js", () => ({ default: apiMock }));
vi.mock("../components/ui/FeedbackModal.jsx", () => ({
  useFeedbackModal: () => ({ showAlert: apiMock.showAlert, showConfirm: apiMock.showConfirm }),
}));

const orders = [
  {
    id: 1,
    order_number: "ORD-1001",
    item_name: "Bracket server",
    material: "PETG-CF",
    preset: "0.20mm Standard",
    infill: 40,
    pattern: "Gyroid",
    estimated_cost: "250000",
    estimated_time: 120,
    status: "production",
    created_at: "2026-01-10T10:00:00Z",
    updated_at: "2026-01-11T10:00:00Z",
  },
  {
    id: 2,
    order_number: "ORD-1002",
    item_name: "Panel rack",
    metadata: { category: "Server Assembly" },
    status: "pending",
    estimated_cost: "150000",
    created_at: "2026-01-12T10:00:00Z",
  },
  {
    id: 3,
    order_number: "ORD-1003",
    item_name: "Housing sensor",
    metadata: {
      material: "PLA Plus",
      color: "Black",
      preset: "0.16mm Optimal",
      infill: 0,
      pattern: "Gyroid",
      estimated_time: 85,
    },
    status: "pending",
    created_at: "2026-01-13T10:00:00Z",
  },
];

function renderProfile() {
  return render(
    <MemoryRouter initialEntries={["/profile?tab=orders"]}>
      <Profile />
    </MemoryRouter>,
  );
}

describe("Profile order details", () => {
  afterEach(() => cleanup());

  beforeEach(() => {
    vi.clearAllMocks();
    apiMock.get.mockImplementation((url) => {
      if (url === "/orders") return Promise.resolve({ data: { orders } });
      if (url === "/invoices") return Promise.resolve({ data: { invoices: [] } });
      return Promise.resolve({ data: { addresses: [] } });
    });
  });

  it("shows the selected order's detailed progress in the profile", async () => {
    renderProfile();

    const orderButton = await screen.findByRole("button", { name: /ORD-1001/ });
    fireEvent.click(orderButton);

    const detail = await screen.findByRole("region", { name: "Detail pesanan" });
    expect(within(detail).getByText("Bracket server")).toBeInTheDocument();
    expect(within(detail).getByText("PETG-CF")).toBeInTheDocument();
    expect(within(detail).getByText("Gyroid · 40%")).toBeInTheDocument();
    expect(within(detail).getByText("Dalam produksi")).toBeInTheDocument();
  });

  it("updates details when another order is selected", async () => {
    renderProfile();

    await waitFor(() => expect(screen.getByRole("region", { name: "Detail pesanan" })).toHaveTextContent("ORD-1001"));
    fireEvent.click(screen.getByRole("button", { name: /ORD-1002/ }));

    const detail = await screen.findByRole("region", { name: "Detail pesanan" });
    expect(within(detail).getByText("Panel rack")).toBeInTheDocument();
    expect(within(detail).getByText("Menunggu")).toBeInTheDocument();
    expect(within(detail).getByText("Kategori jasa")).toBeInTheDocument();
    expect(within(detail).getByText("Server Assembly")).toBeInTheDocument();
    // Services have no print settings, so those rows must not render at all.
    expect(within(detail).queryByText("Material")).not.toBeInTheDocument();
    expect(within(detail).queryByText("Warna")).not.toBeInTheDocument();
    expect(within(detail).queryByText("Preset")).not.toBeInTheDocument();
    expect(within(detail).queryByText("Infill · pola")).not.toBeInTheDocument();
    expect(within(detail).queryByText("Estimasi waktu")).not.toBeInTheDocument();
  });

  it("shows print settings and estimated time from order metadata", async () => {
    renderProfile();

    fireEvent.click(await screen.findByRole("button", { name: /ORD-1003/ }));

    const detail = await screen.findByRole("region", { name: "Detail pesanan" });
    expect(within(detail).getByText("PLA Plus")).toBeInTheDocument();
    expect(within(detail).getByText("Black")).toBeInTheDocument();
    expect(within(detail).getByText("0.16mm Optimal")).toBeInTheDocument();
    expect(within(detail).getByText("Gyroid · 0%" )).toBeInTheDocument();
    expect(within(detail).getByText("85 menit")).toBeInTheDocument();
  });
});
