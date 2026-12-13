import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Catalog from "../pages/Catalog.jsx";
import { FeedbackModalProvider } from "../components/ui/FeedbackModal.jsx";

vi.mock("../components/layout/AppLayout.jsx", () => ({
  Layout: ({ children }) => <div>{children}</div>,
}));

const authFixture = {
  user: { id: 1, role: "user" },
};

vi.mock("../contexts/AuthContext.jsx", () => ({
  useAuth: () => authFixture,
}));

const apiMock = vi.hoisted(() => ({
  get: vi.fn(),
  post: vi.fn(),
}));

vi.mock("../lib/api.js", () => ({ default: apiMock }));

const serviceFixture = {
  id: 7,
  name: "Jasa Rakit Server Basic",
  description: "Jasa perakitan server entry-level",
  category: "Server Assembly",
  base_price: "1500000.00",
  specifications: { scope: "Assembly", warranty: "30 hari garansi jasa" },
};

function renderCatalog() {
  return render(
    <FeedbackModalProvider>
      <Catalog />
    </FeedbackModalProvider>,
  );
}

describe("Catalog page", () => {
  afterEach(() => {
    cleanup();
  });

  beforeEach(() => {
    vi.clearAllMocks();
    apiMock.get.mockResolvedValue({ data: { services: [serviceFixture] } });
    apiMock.post.mockResolvedValue({ status: 201, data: { item: {} } });
  });

  it("lists the services returned by the catalog endpoint", async () => {
    renderCatalog();

    expect(await screen.findByText("Jasa Rakit Server Basic")).toBeInTheDocument();
    expect(screen.getByText("Rp 1.500.000")).toBeInTheDocument();
    expect(apiMock.get).toHaveBeenCalledWith("/catalog");
  });

  it("adds a catalog service to the cart using an item type the API accepts", async () => {
    renderCatalog();

    fireEvent.click(await screen.findByRole("button", { name: /tambah/i }));

    await waitFor(() => expect(apiMock.post).toHaveBeenCalledTimes(1));
    expect(apiMock.post).toHaveBeenCalledWith(
      "/cart",
      expect.objectContaining({
        item_type: "onsite_service",
        service_id: serviceFixture.id,
        item_name: serviceFixture.name,
        price: serviceFixture.base_price,
        quantity: 1,
      }),
    );
  });

  it("confirms the add inside the button instead of opening a blocking dialog", async () => {
    renderCatalog();

    fireEvent.click(await screen.findByRole("button", { name: /tambah/i }));

    expect(await screen.findByText("Ditambahkan")).toBeInTheDocument();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("does not add the same service twice while the tick is showing", async () => {
    renderCatalog();

    const button = await screen.findByRole("button", { name: /tambah/i });
    fireEvent.click(button);
    fireEvent.click(button);

    await waitFor(() => expect(apiMock.post).toHaveBeenCalledTimes(1));

    fireEvent.click(screen.getByRole("button", { name: /ditambahkan/i }));
    expect(apiMock.post).toHaveBeenCalledTimes(1);
  });

  it("keeps the label stable while the request is in flight", async () => {
    let resolvePost;
    apiMock.post.mockReturnValue(
      new Promise((resolve) => {
        resolvePost = resolve;
      }),
    );

    renderCatalog();

    const button = await screen.findByRole("button", { name: /tambah/i });
    fireEvent.click(button);

    // No intermediate "Menambahkan…" label: on a fast API that would flash for
    // a single frame before the tick appears.
    expect(button).toHaveTextContent("Tambah");
    expect(button).toBeDisabled();

    resolvePost({ status: 201, data: { item: {} } });

    await waitFor(() => expect(button).toHaveTextContent("Ditambahkan"));
    expect(button).not.toBeDisabled();
  });
});
