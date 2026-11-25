# ARS FrontEnd — PT Andalan Rapi Sejahtera

Frontend statis untuk platform **ARS Precision Engineering & IT Operations** (jasa onsite server IT + fabrikasi presisi cetak 3D). Tanpa build step: HTML + Tailwind CDN + satu stylesheet lokal.

## Struktur

```
.
├─ index.html                  # Landing page (brand identity)
├─ pages/
│  ├─ portal.html              # Portal navigasi seluruh halaman
│  ├─ login.html               # Autentikasi pengguna
│  ├─ register.html            # Registrasi pengguna
│  ├─ slicing-studio.html      # Slicing 3D Studio (pre-print configurator)
│  ├─ konsultasi-chatbot.html  # AI Consultation Chatbot (ARS AI Assistant)
│  ├─ dashboard.html           # Workspace klien: riwayat & progress cetak
│  ├─ checkout.html            # Checkout & pembayaran
│  ├─ faktur-invoice.html      # Faktur / invoice resmi
│  ├─ tiket-teknisi.html       # Detail tiket & jadwal teknisi onsite
│  └─ admin-slicing.html       # Admin operations & slicing control
├─ assets/
│  ├─ css/style.css            # Design system (token warna, tipografi, pattern)
│  └─ img/ARS_Logo.png         # Logo resmi
├─ docs/
│  ├─ PRD.md                   # Product Requirement Document v1.0.0
│  └─ AGENT.md                 # Persona & aturan operasional ARS AI Assistant
├─ design/
│  └─ ARS-Web.fig              # Source design (Figma)
└─ _archive/stitch-exports/    # Export mentah Stitch (referensi, jangan diedit)
```

## Preview lokal

```powershell
python -m http.server 8000
# buka http://localhost:8000/
```

Atau cukup buka `index.html` di browser (butuh koneksi internet untuk Tailwind CDN & Google Fonts).

## Catatan

- Halaman root `index.html` adalah landing page dan memakai `assets/css/style.css`.
- Semua halaman di `pages/` berbagi stylesheet `../assets/css/style.css` dan memakai Tailwind CDN.
- `pages/portal.html` adalah indeks navigasi seluruh halaman (tanpa navbar, untuk preview cepat).
- Gambar masih memakai URL `lh3.googleusercontent.com` dari export Stitch.
- `_archive/stitch-exports/` berisi versi asli hasil export Stitch (`ARS_-_*.html`) termasuk CSS injeksi adblock yang sudah dibersihkan dari `pages/checkout.html`.

## Business constraints (dari `docs/PRD.md`)

- Tanpa pengadaan hardware: klien menyediakan seluruh komponen.
- Zero public cloud: fokus on-premise / bare-metal.
- Tanpa live camera: status diverifikasi via telemetri sensor digital.
- Tanpa kode promo / diskon palsu.
- Tipografi: `Space Grotesk` (UI/heading) + `JetBrains Mono` (data/telemetri) + `Plus Jakarta Sans` (body). Tidak menggunakan Inter.
- WhatsApp Dispatch resmi: `https://wa.me/6281250887490`.
