document.addEventListener("DOMContentLoaded", () => {
  const loginForm = document.getElementById("ars-login-form");
  const passwordInput = document.getElementById("ars-password");
  const togglePassword = document.querySelector("[data-action='toggle-password']");

  function triggerAuth() {
    const btnText = document.getElementById("btn-text");
    const btnIcon = document.getElementById("btn-icon");
    const btnSpinner = document.getElementById("btn-spinner");
    const submitBtn = document.getElementById("submit-btn");
    btnText.textContent = "Memverifikasi Akun...";
    btnIcon.classList.add("hidden");
    btnSpinner.classList.remove("hidden");
    submitBtn.disabled = true;
    setTimeout(() => {
      btnSpinner.classList.add("hidden");
      btnText.textContent = "Berhasil Masuk";
      submitBtn.classList.remove("bg-[#F59E0B]", "hover:bg-[#D97706]", "text-slate-950");
      submitBtn.classList.add("bg-[#0066FF]", "text-white");
      btnIcon.textContent = "check";
      btnIcon.classList.remove("hidden");
      setTimeout(() => {
        btnText.textContent = "Masuk Sekarang";
        btnIcon.textContent = "arrow_forward";
        submitBtn.classList.remove("bg-[#0066FF]", "text-white");
        submitBtn.classList.add("bg-[#F59E0B]", "hover:bg-[#D97706]", "text-slate-950");
        submitBtn.disabled = false;
      }, 2500);
    }, 1200);
  }

  function simulateSSO(provider) {
    const btnText = document.getElementById("btn-text");
    const originalText = btnText.textContent;
    btnText.textContent = `Menghubungkan ${provider}...`;
    setTimeout(() => { btnText.textContent = originalText; }, 1800);
  }

  if (loginForm) loginForm.addEventListener("submit", (event) => { event.preventDefault(); triggerAuth(); });
  if (togglePassword) togglePassword.addEventListener("click", () => {
    const icon = document.getElementById("eye-icon");
    passwordInput.type = passwordInput.type === "password" ? "text" : "password";
    icon.textContent = passwordInput.type === "password" ? "visibility" : "visibility_off";
  });
  document.querySelectorAll("[data-sso-provider]").forEach((button) => button.addEventListener("click", () => simulateSSO(button.dataset.ssoProvider)));
  [["ars-email", "email-icon"], ["ars-password", "lock-icon"]].forEach(([inputId, iconId]) => {
    const input = document.getElementById(inputId);
    const icon = document.getElementById(iconId);
    if (!input || !icon) return;
    input.addEventListener("focus", () => icon.classList.add("text-[#0066FF]"));
    input.addEventListener("blur", () => icon.classList.remove("text-[#0066FF]"));
  });
});
