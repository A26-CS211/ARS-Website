document.addEventListener("DOMContentLoaded", () => {
  function selectPaymentTab(type) {
    document.querySelectorAll(".payment-panel").forEach((panel) => { panel.classList.add("hidden"); panel.classList.remove("flex"); });
    document.querySelectorAll(".payment-tab-btn").forEach((button) => {
      button.classList.remove("border-primary", "bg-blue-50/50", "border-2");
      button.classList.add("border-border-line", "bg-surface", "border");
      const icon = button.querySelector(".material-symbols-outlined");
      if (icon) { icon.classList.remove("text-primary"); icon.classList.add("text-slate-400"); }
    });
    const panel = document.getElementById(`panel-${type}`);
    const button = document.getElementById(`tab-btn-${type}`);
    if (panel) { panel.classList.remove("hidden"); panel.classList.add("flex"); }
    if (button) {
      button.classList.remove("border-border-line", "bg-surface", "border");
      button.classList.add("border-primary", "bg-blue-50/50", "border-2");
      const icon = button.querySelector(".material-symbols-outlined");
      if (icon) { icon.classList.remove("text-slate-400"); icon.classList.add("text-primary"); }
    }
  }
  document.querySelectorAll(".payment-tab-btn").forEach((button) => button.addEventListener("click", () => selectPaymentTab(button.id.replace("tab-btn-", ""))));
  const copyButton = document.querySelector("[data-action='copy-va']");
  if (copyButton) copyButton.addEventListener("click", () => {
    const va = document.getElementById("va-number").innerText.replace(/\s+/g, "");
    navigator.clipboard.writeText(va).then(() => {
      const copyText = document.getElementById("copy-btn-text");
      copyText.innerText = "Tersalin!";
      setTimeout(() => { copyText.innerText = "Salin No. VA"; }, 2000);
    });
  });
  const payButton = document.getElementById("pay-button");
  if (payButton) payButton.addEventListener("click", () => {
    payButton.innerHTML = '<svg class="animate-spin -ml-1 mr-2 h-4 w-4 text-slate-950" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path></svg><span>Memproses Pembayaran...</span>';
    payButton.classList.add("opacity-80", "pointer-events-none");
    setTimeout(() => {
      payButton.innerHTML = '<span class="material-symbols-outlined text-[20px] text-white">check_circle</span><span class="text-white">Pembayaran Dikonfirmasi • Pesanan Diproses</span>';
      payButton.classList.remove("bg-amber-500", "hover:bg-amber-600", "text-slate-950");
      payButton.classList.add("bg-emerald-600", "hover:bg-emerald-700", "text-white");
    }, 1400);
  });
});
