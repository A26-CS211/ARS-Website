import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { FeedbackModalProvider, useFeedbackModal } from "../components/ui/FeedbackModal.jsx";

function ModalTrigger() {
  const { showAlert, showConfirm } = useFeedbackModal();

  return (
    <>
      <button type="button" onClick={() => showAlert("Berhasil disimpan")}>Tampilkan pesan</button>
      <button type="button" onClick={() => showConfirm("Hapus item ini?")}>Minta konfirmasi</button>
    </>
  );
}

describe("FeedbackModal", () => {
  it("displays a custom modal for alerts and closes it", async () => {
    render(
      <FeedbackModalProvider>
        <ModalTrigger />
      </FeedbackModalProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Tampilkan pesan" }));

    expect(screen.getByRole("dialog")).toHaveTextContent("Berhasil disimpan");
    fireEvent.click(screen.getByRole("button", { name: "Tutup" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("resolves a confirmation from the selected action", async () => {
    render(
      <FeedbackModalProvider>
        <ModalTrigger />
      </FeedbackModalProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Minta konfirmasi" }));
    expect(screen.getByRole("dialog")).toHaveTextContent("Hapus item ini?");

    fireEvent.click(screen.getByRole("button", { name: "Batal" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });
});
