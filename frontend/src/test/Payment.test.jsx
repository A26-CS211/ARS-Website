import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Payment from "../pages/Payment.jsx";
import { MemoryRouter } from "react-router-dom";

vi.mock("../components/layout/AppLayout.jsx", () => ({
  Layout: ({ children }) => <div>{children}</div>,
}));
const feedbackMock = vi.hoisted(() => ({ showAlert: vi.fn(), showConfirm: vi.fn() }));
vi.mock("../components/ui/FeedbackModal.jsx", () => ({ useFeedbackModal: () => feedbackMock }));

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

const apiMock = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn() }));

vi.mock("../lib/api.js", () => ({ default: apiMock }));

describe("manual bank transfer payment", () => {
  afterEach(() => cleanup());

  beforeEach(() => {
    apiMock.get.mockResolvedValue({
      data: {
        invoice: {
          id: 11,
          invoice_number: "INV-11",
          order_number: "ORD-11",
          item_name: "Bracket server",
          amount: "250000",
          status: "unpaid",
        },
      },
    });
    apiMock.post.mockResolvedValue({ data: { invoice: { status: "pending_verification" } } });
  });

  it("uploads the selected transfer proof as multipart form data", async () => {
    render(<MemoryRouter><Payment /></MemoryRouter>);

    expect(await screen.findByText("INV-11")).toBeInTheDocument();
    const file = new File(["proof-bytes"], "bukti transfer.jpg", { type: "image/jpeg" });
    fireEvent.change(screen.getByLabelText("Bukti transfer"), { target: { files: [file] } });
    fireEvent.change(screen.getByLabelText("Catatan transfer"), { target: { value: "Transfer testing" } });
    fireEvent.click(screen.getByRole("button", { name: "Kirim bukti transfer" }));

    await waitFor(() => expect(apiMock.post).toHaveBeenCalledTimes(1));
    const [path, body] = apiMock.post.mock.calls[0];
    expect(path).toBe("/invoices/11/proof");
    expect(body).toBeInstanceOf(FormData);
    expect(body.get("payment_note")).toBe("Transfer testing");
    expect(body.get("proof")).toBe(file);
    expect(await screen.findByText(/menunggu verifikasi admin/i)).toBeInTheDocument();
  });

  it("refuses to submit when no proof file is selected", async () => {
    render(<MemoryRouter><Payment /></MemoryRouter>);

    expect(await screen.findByText("INV-11")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Kirim bukti transfer" }));

    expect(await screen.findByText(/pilih file bukti transfer/i)).toBeInTheDocument();
    expect(apiMock.post).not.toHaveBeenCalled();
  });

  it("uses the themed confirmation modal before cancelling the order", async () => {
    feedbackMock.showConfirm.mockResolvedValue(false);
    render(<MemoryRouter><Payment /></MemoryRouter>);

    expect(await screen.findByText("INV-11")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /batalkan order/i }));

    expect(feedbackMock.showConfirm).toHaveBeenCalledWith(
      "Batalkan order ORD-11? Tindakan ini tidak dapat dibatalkan.",
      expect.objectContaining({ type: "warning" }),
    );
    expect(apiMock.post).not.toHaveBeenCalled();
  });

  it("creates checkout with bank_transfer before opening payment", async () => {
    const { default: Checkout } = await import("../pages/Checkout.jsx");
    apiMock.get.mockImplementation((path) => Promise.resolve(path === "/cart"
      ? { data: { items: [{ id: 1, item_name: "Bracket", price: "250000", quantity: 1 }], total: "250000" } }
      : { data: { addresses: [{ id: 3, full_name: "Test", is_default: true }] } }));
    apiMock.post.mockResolvedValue({ data: { invoices: [{ id: 12 }] } });

    render(<MemoryRouter><Checkout /></MemoryRouter>);
    fireEvent.click(await screen.findByRole("button", { name: "Bayar Sekarang" }));

    await waitFor(() => expect(apiMock.post).toHaveBeenCalledWith("/checkout", {
      address_id: 3,
      payment_method: "bank_transfer",
    }));
  });
});
