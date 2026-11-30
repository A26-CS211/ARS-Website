document.addEventListener("DOMContentLoaded", () => {
  const jobs = {
    "ARS-ORD-1082": { id: "#ARS-ORD-1082", file: "mount_bracket_dual_120.stl", client: "PT Data Integra Nusantara • Bpk. Hendra K.", mat: "PETG Technical Black", profile: "* 0.20mm Standard @BBL P2S", infill: "40% Gyroid" },
    "ARS-ORD-1083": { id: "#ARS-ORD-1083", file: "casing_mini_itx_custom_v3.step", client: "Bpk. Hendra Kurniawan • Personal IT Project", mat: "ABS Engineering Grey", profile: "0.16mm Standard @BBL P2S", infill: "25% Cubic" },
    "ARS-ORD-1084": { id: "#ARS-ORD-1084", file: "rack_tray_1u_mod.stl", client: "CV Solusi Jaringan Prima • Bpk. Dimas", mat: "PC/Nylon Tough", profile: "0.24mm Standard @BBL P2S", infill: "100% Solid (High-Stress)" },
    "ARS-ORD-1080": { id: "#ARS-ORD-1080", file: "guide_cable_server_bay.stl", client: "Archipelago Server Labs • Ibu Maya", mat: "PLA+ White", profile: "0.20mm Standard @BBL P2S", infill: "20% Honeycomb" },
    "ARS-ORD-1079": { id: "#ARS-ORD-1079", file: "faceplate_modem_fiber.step", client: "Fintech Solusi Utama • Mas Adit", mat: "PETG Technical Black", profile: "0.12mm High Quality @BBL P2S", infill: "15% Gyroid" },
  };
  document.querySelectorAll(".job-row").forEach((row) => row.addEventListener("click", () => {
    const orderId = row.querySelector(".font-tech-data-md")?.textContent.trim().replace(/^#/, "");
    const data = jobs[orderId];
    if (!data) return;
    document.getElementById("inspector-order-id").innerText = data.id;
    document.getElementById("inspector-file-name").innerText = data.file;
    document.getElementById("inspector-client").innerText = data.client;
    document.getElementById("inspector-mat").innerText = data.mat;
    document.getElementById("inspector-profile").innerText = data.profile;
    document.getElementById("inspector-infill").innerText = data.infill;
    document.querySelectorAll(".job-row").forEach((item) => item.classList.remove("bg-surface-container-low/40"));
    row.classList.add("bg-surface-container-low/40");
  }));
  document.querySelectorAll("#status-filter-pills .filter-btn").forEach((button) => button.addEventListener("click", function () {
    document.querySelectorAll("#status-filter-pills .filter-btn").forEach((item) => {
      item.classList.remove("bg-primary", "text-on-primary");
      item.classList.add("bg-surface-container-low", "text-on-surface");
    });
    this.classList.remove("bg-surface-container-low", "text-on-surface");
    this.classList.add("bg-primary", "text-on-primary");
  }));
  const searchInput = document.getElementById("search-input");
  if (searchInput) searchInput.addEventListener("input", (event) => {
    const query = event.target.value.toLowerCase();
    document.querySelectorAll("#order-queue-table tbody tr").forEach((row) => { row.style.display = row.innerText.toLowerCase().includes(query) ? "" : "none"; });
  });
});
