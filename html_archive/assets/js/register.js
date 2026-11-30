document.addEventListener("DOMContentLoaded", () => {
  const baseBarClass = "h-1.5 rounded-full bg-[#E2E8F0] transition-colors duration-300";
  document.querySelectorAll("[data-password-toggle]").forEach((button) => {
    button.addEventListener("click", () => {
      const input = document.getElementById(button.dataset.passwordToggle);
      const icon = button.querySelector("span");
      input.type = input.type === "password" ? "text" : "password";
      icon.textContent = input.type === "password" ? "visibility" : "visibility_off";
    });
  });
  const form = document.getElementById("ars-registration");
  if (form) form.addEventListener("submit", (event) => event.preventDefault());
  const password = document.getElementById("password");
  if (!password) return;
  password.addEventListener("input", () => {
    const val = password.value;
    const bars = ["bar-1", "bar-2", "bar-3"].map((id) => document.getElementById(id));
    const label = document.getElementById("strength-label");
    bars.forEach((bar) => { bar.className = baseBarClass; });
    if (!val) {
      label.textContent = "Menunggu Input";
      label.className = "font-label-sm text-label-sm text-[#64748B] uppercase tracking-wider";
      return;
    }
    let score = 0;
    if (val.length >= 8) score++;
    if (/[A-Z]/.test(val) && /[0-9]/.test(val)) score++;
    if (/[^A-Za-z0-9]/.test(val) && val.length >= 10) score++;
    if (score <= 1) {
      bars[0].className = "h-1.5 rounded-full bg-red-500 transition-colors duration-300";
      label.textContent = "Keamanan Lemah";
      label.className = "font-label-sm text-label-sm text-red-600 uppercase tracking-wider";
    } else if (score === 2) {
      bars[0].className = bars[1].className = "h-1.5 rounded-full bg-[#F59E0B] transition-colors duration-300";
      label.textContent = "Keamanan Cukup";
      label.className = "font-label-sm text-label-sm text-[#D97706] uppercase tracking-wider";
    } else {
      bars.forEach((bar) => { bar.className = "h-1.5 rounded-full bg-[#0066FF] transition-colors duration-300"; });
      label.textContent = "Enkripsi Kuat";
      label.className = "font-label-sm text-label-sm text-[#0066FF] uppercase tracking-wider";
    }
  });
});
