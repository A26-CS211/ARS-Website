# ARS — PT Andalan Rapi Sejahtera

Website **ARS Precision Engineering & IT Operations** menggunakan React/Vite di frontend dan Express di backend. HTML statis lama disimpan terpisah di `legacy/` sebagai referensi.

## Struktur project

```text
.
├─ backend/                    # Express API, CommonJS
│  ├─ src/
│  │  ├─ config/               # PostgreSQL dan inisialisasi skema
│  │  ├─ modules/              # Route auth, slicing, catalog, cart, order,
│  │  │                         # invoice, ticket, address, dan checkout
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

Salin `frontend/.env.example` menjadi `frontend/.env` lalu isi konfigurasi Firebase dan URL API. Salin `backend/.env.example` menjadi `backend/.env`, isi PostgreSQL, JWT, `FIREBASE_PROJECTID`, dan JSON `FIREBASE_SERVICE_ACCOUNT_KEY`, lalu jalankan backend dari root:

```powershell
npm run dev:backend
```

Jalankan frontend dari root:

```powershell
npm run dev:frontend
```

File `.env` berisi rahasia dan tidak boleh di-commit.

Backend menggunakan port `5000` secara hard-coded saat ini. Pastikan PostgreSQL
dapat diakses dan kredensial Firebase Admin valid karena skema, akun admin awal,
dan katalog diinisialisasi saat server mulai.

### Pemeriksaan API dasar

Dengan backend berjalan, endpoint berikut dapat digunakan untuk memeriksa
kesehatan server dan data katalog:

```powershell
Invoke-RestMethod http://localhost:5000/health
Invoke-RestMethod http://localhost:5000/api/catalog
```

Endpoint utama backend tersedia di `/auth`, `/api`, `/api/orders`,
`/api/invoices`, `/api/tickets`, `/api/catalog`, `/api/cart`,
`/api/addresses`, dan `/api/checkout`. Endpoint yang membutuhkan autentikasi
harus dipanggil dengan token yang sesuai.

## Pemeriksaan frontend

Jalankan dari root:

```powershell
npm test
npm run lint
npm run build
git diff --check
```

## Aturan struktur

- `frontend/src/pages/` berisi komposisi halaman; komponen yang spesifik fitur berada di `features/<fitur>/`.
- `frontend/src/components/` hanya untuk komponen bersama lintas fitur.
- `backend/src/modules/<fitur>/` mengelompokkan implementasi API per fitur.
- Modul backend aktif mencakup autentikasi, slicing, orders, invoices, tickets,
  catalog, cart, addresses, dan checkout.
- `legacy/` hanya untuk referensi; perubahan pada aplikasi aktif dilakukan di `frontend/`.

## Business constraints (dari `docs/PRD.md`)

- Tanpa pengadaan hardware: klien menyediakan seluruh komponen.
- Zero public cloud: fokus on-premise / bare-metal.
- Tanpa live camera: status diverifikasi via telemetri sensor digital.
- Tanpa kode promo / diskon palsu.
- Tipografi: `Space Grotesk` (UI/heading) + `JetBrains Mono` (data/telemetri) + `Plus Jakarta Sans` (body). Tidak menggunakan Inter.
- WhatsApp Dispatch resmi: `https://wa.me/6281250887490`.
