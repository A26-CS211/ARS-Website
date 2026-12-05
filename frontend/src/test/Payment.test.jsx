import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Payment from "../pages/Payment.jsx";
import { MemoryRouter } from "react-router-dom";

vi.mock("../components/layout/AppLayout.jsx", () => ({
  Layout: ({ children }) => <div>{children}</div>,
}));

const authFixture = {
  user: { id: 7 },
  getIdToken: vi.fn().mockResolvedValue("token"),
};

vi.mock("../contexts/AuthContext.jsx", () => ({
  useAuth: () => authFixture,
}));

vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual("react-router-dom");
  return { ...actual, useParams: () => ({ invoiceId: "11" }) };
});

describe("simulated payment", () => {
  afterEach(() => cleanup());

  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn((url) => {
      if (url.includes("/api/invoices/11") && !url.endsWith("/proof")) {
        return Promise.resolve({
          ok: true,
          json: async () => ({
            invoice: {
              id: 11,
              invoice_number: "INV-11",
              order_number: "ORD-11",
              item_name: "Bracket server",
              amount: "250000",
              status: "unpaid",
            },
          }),
        });
      }
      return Promise.resolve({ ok: true, json: async () => ({ invoice: { status: "pending_verification" } }) });
    }));
  });

  it("submits a dummy transfer proof without claiming payment is complete", async () => {
    render(<MemoryRouter><Payment /></MemoryRouter>);

    expect(await screen.findByText("INV-11")).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Catatan transfer"), { target: { value: "Transfer testing" } });
    fireEvent.click(screen.getByRole("button", { name: "Kirim bukti transfer" }));

    await waitFor(() => expect(fetch).toHaveBeenCalledWith(
      "http://localhost:5000/api/invoices/11/proof",
      expect.objectContaining({ method: "POST" }),
    ));
    expect(await screen.findByText(/menunggu verifikasi admin/i)).toBeInTheDocument();
  });
});
