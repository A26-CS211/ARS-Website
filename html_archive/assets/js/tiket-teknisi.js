document.addEventListener("DOMContentLoaded", () => {
  const checkboxes = document.querySelectorAll(".sow-checkbox");
  const progressText = document.getElementById("checklist-progress-text");
  const progressBar = document.getElementById("checklist-progress-bar");
  function updateProgress() {
    const total = checkboxes.length;
    const checked = [...checkboxes].filter((checkbox) => checkbox.checked).length;
    const percent = total ? Math.round((checked / total) * 100) : 0;
    if (progressText) progressText.textContent = `${checked} / ${total} Selesai (${percent}%)`;
    if (progressBar) progressBar.style.width = `${percent}%`;
  }
  checkboxes.forEach((checkbox) => checkbox.addEventListener("change", updateProgress));
  const bastButton = document.getElementById("btn-bast-download");
  if (bastButton) bastButton.addEventListener("click", () => {
    const originalText = bastButton.innerHTML;
    bastButton.innerHTML = '<span class="material-symbols-outlined text-[18px] animate-spin">refresh</span> Mengunduh BAST...';
    setTimeout(() => {
      bastButton.innerHTML = '<span class="material-symbols-outlined text-[18px]">check</span> Berhasil Diunduh!';
      setTimeout(() => { bastButton.innerHTML = originalText; }, 2500);
    }, 800);
  });
  const rescheduleButton = document.getElementById("btn-reschedule");
  if (rescheduleButton) rescheduleButton.addEventListener("click", () => alert("Permintaan Perubahan Jadwal untuk Tiket TASK-IT-402 telah diajukan ke Dispatcher ARS. Customer support kami akan menghubungi Anda via WhatsApp."));
});
