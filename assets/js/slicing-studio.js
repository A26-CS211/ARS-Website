document.addEventListener("DOMContentLoaded", () => {
  const materials = {
    "PLA+": { rate: 1200, baseTimeMult: 1.0 },
    PETG: { rate: 1400, baseTimeMult: 0.92 },
    ABS: { rate: 1500, baseTimeMult: 1.05 },
    Resin: { rate: 2200, baseTimeMult: 0.78 },
  };
  let currentMaterial = "PLA+";
  let currentLayerHeight = 0.16;
  let currentInfill = 25;
  const layerSlider = document.getElementById("layerSlider");
  const layerHeightVal = document.getElementById("layerHeightVal");
  const verticalLayerSlider = document.getElementById("verticalLayerSlider");
  const layerCounter = document.getElementById("layerCounter");
  const infillInput = document.getElementById("infillPercent");
  const materialButtons = document.querySelectorAll(".mat-option");
  const formatIDR = (num) => `Rp ${Math.round(num).toLocaleString("id-ID")}`;
  function recalculateCosts() {
    const material = materials[currentMaterial] || materials["PLA+"];
    const totalMass = Math.round((140 + (currentInfill / 100) * 175) * 10) / 10;
    const adjustedMinutes = Math.round(270 * (0.16 / currentLayerHeight) * material.baseTimeMult);
    const matCost = totalMass * material.rate * 0.38;
    const machineCost = (adjustedMinutes / 60) * 11000;
    document.getElementById("dispBuildTime").innerText = `${Math.floor(adjustedMinutes / 60)} Jam ${adjustedMinutes % 60} Menit`;
    document.getElementById("dispFilamentMass").innerHTML = `${totalMass.toFixed(1)} <span class="text-body-sm font-body-md">gram</span>`;
    document.getElementById("costMaterial").innerText = formatIDR(matCost);
    document.getElementById("costMachine").innerText = formatIDR(machineCost);
    document.getElementById("costTotal").innerText = formatIDR(matCost + machineCost + 15000);
  }
  if (layerSlider) layerSlider.addEventListener("input", (event) => {
    currentLayerHeight = parseFloat(event.target.value);
    layerHeightVal.innerText = `${currentLayerHeight.toFixed(2)} mm`;
    recalculateCosts();
  });
  if (infillInput) infillInput.addEventListener("input", (event) => {
    currentInfill = Math.min(100, Math.max(5, parseInt(event.target.value, 10) || 20));
    recalculateCosts();
  });
  materialButtons.forEach((button) => button.addEventListener("click", () => {
    materialButtons.forEach((item) => {
      item.classList.remove("bg-blue-50", "border-primary", "text-primary");
      item.classList.add("bg-surface-container", "border-outline-variant", "text-on-surface");
    });
    button.classList.add("bg-blue-50", "border-primary", "text-primary");
    button.classList.remove("bg-surface-container", "border-outline-variant", "text-on-surface");
    currentMaterial = button.getAttribute("data-mat");
    const cost = parseInt(button.getAttribute("data-cost"), 10).toLocaleString("id-ID");
    document.getElementById("materialCostTag").innerText = `Rp ${cost} / gram`;
    recalculateCosts();
  }));
  if (verticalLayerSlider) verticalLayerSlider.addEventListener("input", (event) => { layerCounter.innerText = event.target.value; });
  const sliceButton = document.getElementById("sliceBtn");
  if (sliceButton) sliceButton.addEventListener("click", () => {
    const originalHTML = sliceButton.innerHTML;
    sliceButton.disabled = true;
    sliceButton.innerHTML = '<span class="material-symbols-outlined text-[24px] animate-spin">rotate_right</span><span>Menghitung Toolpath...</span>';
    setTimeout(() => {
      sliceButton.disabled = false;
      sliceButton.innerHTML = '<span class="material-symbols-outlined text-[24px] text-on-secondary">check_circle</span><span>Selesai: 1.250 Layer</span>';
      setTimeout(() => { sliceButton.innerHTML = originalHTML; }, 3000);
    }, 1200);
  });
  const queueButton = document.getElementById("addToQueueBtn");
  if (queueButton) queueButton.addEventListener("click", (event) => {
    event.preventDefault();
    queueButton.innerText = "Ditambahkan ke Antrean ARS";
    setTimeout(() => { queueButton.innerHTML = '<span class="material-symbols-outlined text-[22px]">local_printshop</span><span>Lanjut ke Print &amp; Payment →</span>'; }, 2500);
  });
  [["supportToggle", true], ["adhesionToggle", false]].forEach(([id, initial]) => {
    const toggle = document.getElementById(id);
    if (!toggle) return;
    let active = initial;
    toggle.addEventListener("click", () => {
      active = !active;
      const thumb = toggle.querySelector("div");
      toggle.classList.replace(active ? "bg-slate-300" : "bg-primary-container", active ? "bg-primary-container" : "bg-slate-300");
      thumb.classList.toggle("translate-x-4", active);
    });
  });
});
