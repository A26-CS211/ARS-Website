import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Invoice from "../pages/Invoice.jsx";

const invoiceApi = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn() }));
const feedback = vi.hoisted(() => ({ showConfirm: vi.fn() }));
const invoiceUser = { id: 1 };

vi.mock("../components/layout/AppLayout.jsx", () => ({ Layout: ({ children }) => <div>{children}</div> }));
vi.mock("../contexts/AuthContext.jsx", () => ({ useAuth: () => ({ user: invoiceUser }) }));
vi.mock("../components/ui/FeedbackModal.jsx", () => ({ useFeedbackModal: () => feedback }));
vi.mock("../lib/api.js", () => ({ default: invoiceApi }));

describe("invoice cancellation", () => {
  afterEach(() => cleanup());

  beforeEach(() => {
    vi.clearAllMocks();
    feedback.showConfirm.mockResolvedValue(false);
    invoiceApi.get.mockResolvedValue({ data: { invoices: [{
      id: 11,
      invoice_number: "INV-11",
      order_number: "ORD-11",
      amount: "250000",
      status: "unpaid",
    }] } });
  });

  it("uses the themed confirmation modal before cancelling the invoice", async () => {
    render(<MemoryRouter><Invoice /></MemoryRouter>);

    expect(await screen.findByText("INV-11")).toBeInTheDocument();
    const cancelButton = screen.getByRole("button", { name: "Batalkan order" });
    fireEvent.click(cancelButton);

    await waitFor(() => expect(feedback.showConfirm).toHaveBeenCalledWith(
      "Batalkan order ORD-11? Tindakan ini tidak dapat dibatalkan.",
      expect.objectContaining({ type: "warning", title: "Batalkan order", confirmLabel: "Batalkan" }),
    ));
    expect(invoiceApi.post).not.toHaveBeenCalled();
  });
});
