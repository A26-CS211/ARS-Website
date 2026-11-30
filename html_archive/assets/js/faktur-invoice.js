document.addEventListener("DOMContentLoaded", () => {
  const printButton = document.querySelector("[data-action='print-invoice']");
  if (printButton) printButton.addEventListener("click", () => window.print());
  const copyButton = document.getElementById("copyLinkBtn");
  if (copyButton) copyButton.addEventListener("click", () => {
    navigator.clipboard.writeText(window.location.href).then(() => alert("Tautan audit berhasil disalin!"));
  });
});
