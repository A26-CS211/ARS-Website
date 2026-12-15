# ARS — PT Andalan Rapi Sejahtera

Website **ARS Precision Engineering & IT Operations** menggunakan React/Vite di frontend dan Express di backend. Situs statis lama disimpan di `html_archive/` sebagai referensi saja.

Layanan yang ditawarkan: cetak 3D (armada Bambu Lab P2S) dan instalasi server onsite (rack 1U–4U, Linux headless).

## Struktur project

```text
.
├─ backend/                    # Express API, CommonJS
│  ├─ src/
│  │  ├─ config/               # PostgreSQL, inisialisasi skema, seed
│  │  ├─ modules/              # Route per fitur (auth, slicing, orders,
│  │  │                         # invoice, ticket, catalog, cart, address,
│  │  │                         # checkout) + agregator v1
│  │  └─ server.js             # Entry point Express
│  ├─ profiles/                # Profil slicing OrcaSlicer (JSON)
│  ├─ storage/                 # File job sementara (gitignored)
│  └─ .env.example
├─ frontend/                   # React 18 + Vite SPA
│  ├─ public/                  # Arsip gambar publik: ARS_Logo.png, ARS_Icon.png
│  ├─ src/
│  │  ├─ app/                  # Routing dan konstanta global
│  │  ├─ components/
│  │  │  ├─ layout/            # Header, footer, widget konsultasi
│  │  │  ├─ three/             # Scene 3D hero (Three.js)
│  │  │  └─ ui/                # Primitif UI, modal, theme toggle
│  │  ├─ config/               # Firebase client, base URL API
│  │  ├─ contexts/             # AuthContext, ThemeContext
│  │  ├─ features/             # Komponen/data spesifik fitur
│  │  ├─ lib/                  # Axios instance
│  │  ├─ pages/                # Halaman yang dipetakan ke route
│  │  ├─ styles/               # Tailwind + token desain
│  │  └─ test/                 # Vitest + Testing Library
│  ├─ DESIGN.md                # Sistem desain: token, tipografi, gerak
│  ├─ index.html
│  └─ .env.example
├─ docs/                       # PRD, panduan operasional, catatan desain
├─ html_archive/               # Situs statis lama (referensi saja)
├─ package.json                # npm workspaces & root commands
└─ package-lock.json           # shared workspace lockfile
```

## Menjalankan secara lokal

Install dependencies sekali dari root (npm workspaces):

```powershell
npm install
```

Salin `frontend/.env.example` menjadi `frontend/.env` lalu isi konfigurasi Firebase. Salin `backend/.env.example` menjadi `backend/.env`, isi PostgreSQL, JWT, `FIREBASE_PROJECTID`, dan JSON `FIREBASE_SERVICE_ACCOUNT_KEY`, lalu jalankan backend dari root:

```powershell
npm run dev:backend
```

Jalankan frontend di terminal terpisah:

```powershell
npm run dev:frontend
```

Frontend berjalan di `http://localhost:5173`. File `.env` berisi rahasia dan tidak boleh di-commit.

Catatan backend:

- Port `5000` masih hard-coded di `backend/src/server.js`; nilai `PORT` di `.env` belum dipakai.
- PostgreSQL harus dapat diakses dan kredensial Firebase Admin valid, karena skema, akun admin awal, dan katalog diinisialisasi saat server mulai.
- Endpoint API dipasang di bawah prefiks `/api/v1`. Pemotongan model memanggil OrcaSlicer di path tetap `C:\Program Files\OrcaSlicer\orca-slicer.exe` (`orca-slicer` di Linux), jadi fitur slicing tidak berjalan tanpa binary tersebut.

### Pemeriksaan API dasar

Dengan backend berjalan:

```powershell
Invoke-RestMethod http://localhost:5000/health
Invoke-RestMethod http://localhost:5000/api/v1/catalog
```

Modul API aktif: `/api/v1/auth`, `/api/v1/slice` (buat job), `/api/v1/slices` (ambil file job), `/api/v1/orders`, `/api/v1/invoices`, `/api/v1/tickets`, `/api/v1/catalog`, `/api/v1/cart`, `/api/v1/addresses`, dan `/api/v1/checkout`. Endpoint yang membutuhkan autentikasi harus dipanggil dengan Bearer token.

## Pemeriksaan frontend

Jalankan dari root:

```powershell
npm test
npm run build
```

`npm test` menjalankan 46 tes di 13 file (Vitest + Testing Library). Backend belum memiliki tes otomatis.

`npm run lint` dan `npm run format:check` saat ini **belum bersih** dan bukan gate rilis: lint masih melaporkan `react-hooks/set-state-in-effect` serta variabel tak terpakai di beberapa halaman lama, dan repo belum diformat Prettier. Perbaiki hanya pada file yang sedang disentuh.

## Desain dan tema

Antarmuka memakai satu sistem desain industri: palet kobalt/amber yang diturunkan dari logo, tipografi Space Grotesk (display), IBM Plex Sans (body), dan IBM Plex Mono (data). Detail lengkap ada di [`frontend/DESIGN.md`](frontend/DESIGN.md).

- `frontend/src/styles/styles.css` memetakan utilitas Tailwind (`bg-white`, `text-slate-*`, `bg-blue-600`, `border-slate-200`, dll.) ke CSS variable, sehingga mode terang/gelap berganti tanpa menulis ulang tiap halaman.
- Tema disimpan di `ThemeContext` dan diterapkan lewat atribut `data-theme` pada `<html>`; kanvas 3D memantau atribut ini agar ikut berganti warna.
- Token gerak: `--motion-fast` (120 ms), `--motion-med` (200 ms), `--ease-industrial`. Semua animasi dimatikan atau disederhanakan di bawah `prefers-reduced-motion`.
- Aset merek: `frontend/public/ARS_Logo.png` (wordmark) dan `frontend/public/ARS_Icon.png` (ikon favicon persegi).

## Aturan struktur

- `frontend/src/pages/` berisi komposisi halaman; komponen yang spesifik fitur berada di `features/<fitur>/`.
- `frontend/src/components/` hanya untuk komponen bersama lintas fitur.
- `backend/src/modules/<fitur>/` mengelompokkan implementasi API per fitur.
- Skema dan seed database dibuat di `backend/src/config/init.js` saat server mulai; tambahkan tabel/kolom di sana.
- `html_archive/` hanya untuk referensi; perubahan pada aplikasi aktif dilakukan di `frontend/`.
- Jangan commit isi `backend/storage/` atau `backend/temp/`.

## Business constraints (dari `docs/PRD.md`)

- Tanpa pengadaan hardware: klien menyediakan seluruh komponen.
- Zero public cloud: fokus on-premise / bare-metal.
- Tanpa live camera: status diverifikasi via telemetri sensor digital.
- Tanpa kode promo / diskon palsu.
- Tipografi: `Space Grotesk` (display), `IBM Plex Sans` (body), `IBM Plex Mono` (data/telemetri). Tidak menggunakan Inter.
- WhatsApp resmi: `https://wa.me/6281250887490`.
