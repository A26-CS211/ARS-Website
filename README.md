# ARS — PT Andalan Rapi Sejahtera

Website **ARS Precision Engineering & IT Operations** menggunakan React/Vite di frontend dan Express di backend. HTML statis lama disimpan terpisah di `legacy/` sebagai referensi.

## Struktur project

```text
.
├─ backend/                    # Express API, CommonJS
│  ├─ src/
│  │  ├─ config/               # PostgreSQL dan inisialisasi skema
│  │  ├─ modules/auth/         # Route autentikasi
│  │  └─ server.js             # Entry point Express
│  ├─ .env.example
│  ├─ package.json
│  └─ package-lock.json
├─ frontend/                   # React + Vite SPA
│  ├─ src/
│  │  ├─ app/                  # Routing aplikasi dan konstanta global
│  │  ├─ components/           # Komponen lintas fitur (layout, UI)
│  │  ├─ config/               # Integrasi Firebase client
│  │  ├─ features/             # Komponen/data spesifik fitur
│  │  │  ├─ account/
│  │  │  └─ slicing/data/
│  │  ├─ pages/                # Halaman yang dipetakan ke route
│  │  ├─ styles/
│  │  └─ test/
│  ├─ index.html
│  ├─ .env.example
│  ├─ package.json
│  └─ vite.config.js
├─ package.json                # npm workspaces & root commands
├─ package-lock.json           # shared workspace lockfile
├─ docs/                       # PRD dan panduan operasional
└─ legacy/                     # HTML/CSS/JS lama, desain, ekspor Stitch
```

## Menjalankan secara lokal

Install dependencies sekali dari root (npm workspaces):

```powershell
npm install
```

Salin `frontend/.env.example` menjadi `frontend/.env` lalu isi konfigurasi Firebase dan URL API. Salin `backend/.env.example` menjadi `backend/.env`, isi PostgreSQL, JWT, dan Firebase Admin, lalu jalankan backend dari root:

```powershell
npm run dev:backend
```

Jalankan frontend dari root:

```powershell
npm run dev:frontend
```

File `.env` berisi rahasia dan tidak boleh di-commit.

## Pemeriksaan frontend

Jalankan dari root:

```powershell
npm test
npm run lint
npm run build
```

## Aturan struktur

- `frontend/src/pages/` berisi komposisi halaman; komponen yang spesifik fitur berada di `features/<fitur>/`.
- `frontend/src/components/` hanya untuk komponen bersama lintas fitur.
- `backend/src/modules/<fitur>/` mengelompokkan implementasi API per fitur. Saat ini modul backend yang tersedia adalah autentikasi.
- `legacy/` hanya untuk referensi; perubahan pada aplikasi aktif dilakukan di `frontend/`.

## Business constraints (dari `docs/PRD.md`)

- Tanpa pengadaan hardware: klien menyediakan seluruh komponen.
- Zero public cloud: fokus on-premise / bare-metal.
- Tanpa live camera: status diverifikasi via telemetri sensor digital.
- Tanpa kode promo / diskon palsu.
- Tipografi: `Space Grotesk` (UI/heading) + `JetBrains Mono` (data/telemetri) + `Plus Jakarta Sans` (body). Tidak menggunakan Inter.
- WhatsApp Dispatch resmi: `https://wa.me/6281250887490`.
