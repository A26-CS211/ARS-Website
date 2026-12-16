# ARS — Platform Digital PT Andalan Rapi Sejahtera

Platform web untuk memperkenalkan dan mengelola layanan **rekayasa server onsite** serta **fabrikasi komponen presisi dengan cetak 3D**. Proyek ini membantu usaha jasa dan produksi seperti ARS menjangkau pelanggan secara digital, menyederhanakan konsultasi dan pemesanan, serta memberi gambaran awal biaya dan proses sebelum pekerjaan dimulai.

## Latar belakang dan solusi

Usaha kecil dan menengah di bidang jasa maupun produksi kerap menghadapi tantangan yang sama: informasi layanan tersebar, konsultasi dan pemesanan masih banyak dilakukan secara manual, dan pelanggan sulit memperkirakan kebutuhan serta biaya untuk pekerjaan khusus. ARS menjawab tantangan tersebut melalui satu website yang menyatukan informasi layanan, proses pemesanan, dan dukungan pelanggan.

| Tantangan | Solusi pada platform |
| --- | --- |
| Pelanggan kesulitan menemukan informasi layanan dan cara pemesanan | Website responsif menampilkan layanan, katalog, dan alur pemesanan dalam satu tempat |
| Permintaan komponen khusus membutuhkan spesifikasi dan estimasi awal | Fitur **3D Slicing** menerima model 3D dan menghitung estimasi biaya, waktu cetak, serta penggunaan filamen berdasarkan konfigurasi |
| Pertanyaan teknis berulang memperlambat konsultasi | **Chatbot konsultasi AI** membantu menjawab pertanyaan awal dan menyediakan jalur lanjutan melalui WhatsApp |
| Status transaksi dan administrasi tersebar | Fitur akun, keranjang, checkout, pesanan, faktur, dan tiket menyatukan alur layanan digital |

## Fitur utama

### Website layanan dan pemesanan
- Menampilkan layanan cetak 3D dan instalasi server onsite.
- Menyediakan katalog, autentikasi pengguna, keranjang belanja, alamat, dan checkout.
- Mendukung pengelolaan pesanan, faktur, serta tiket layanan.
- Menggunakan tampilan responsif dengan pilihan tema terang dan gelap.

### 3D Slicing Studio
Pelanggan dapat mengunggah model **`.stl`** atau **`.3mf`**, lalu memilih material, preset cetak, warna, pola, dan densitas infill. Sistem meneruskan konfigurasi ke OrcaSlicer dan menampilkan estimasi biaya, waktu cetak, penggunaan filamen, serta informasi job. Fitur ini membantu pelanggan memahami kebutuhan produksi sebelum mengajukan pesanan.

### Chatbot konsultasi
Widget **ARS Tech Assistant** membantu pelanggan menyampaikan kebutuhan, seperti komponen yang ingin dicetak atau kebutuhan instalasi server, dan memperoleh respons awal secara daring. Jika konsultasi perlu dilanjutkan, pelanggan dapat beralih ke WhatsApp. Chatbot membutuhkan layanan AI yang dapat dijangkau backend melalui `AI_BASE_URL` (nilai bawaan: `http://localhost:8000`).

## Teknologi

- **Frontend:** React 18, Vite, Tailwind CSS, Three.js
- **Backend:** Node.js, Express, dan PostgreSQL
- **Autentikasi:** Firebase client dan Firebase Admin
- **Pemrosesan model 3D:** OrcaSlicer
- **Pengujian frontend:** Vitest dan Testing Library

## Struktur proyek

```text
.
├─ backend/                    # Express API
│  ├─ src/config/               # PostgreSQL, skema, dan seed
│  ├─ src/modules/              # Fitur API: auth, AI, slicing, pesanan,
│  │                            # katalog, checkout, faktur, dan tiket
│  ├─ profiles/                 # Profil slicing OrcaSlicer
│  └─ storage/                  # File job sementara (gitignored)
├─ frontend/                   # React + Vite SPA
│  ├─ src/app/                  # Routing dan konstanta global
│  ├─ src/components/           # Komponen layout, UI, dan Three.js
│  ├─ src/features/             # Komponen dan data per fitur
│  ├─ src/pages/                # Halaman aplikasi
│  ├─ src/styles/               # Tailwind dan token desain
│  ├─ DESIGN.md                 # Sistem desain
│  └─ .env.example
├─ docs/                       # PRD dan dokumentasi proyek
├─ html_archive/               # Situs lama untuk referensi
├─ package.json                # npm workspaces dan perintah root
└─ package-lock.json
```

## Menjalankan secara lokal

Pastikan PostgreSQL, Firebase, OrcaSlicer, dan layanan AI tersedia sesuai kebutuhan fitur yang akan dijalankan. Dari direktori root, pasang dependency workspace:

```bash
npm install
```

Salin `frontend/.env.example` menjadi `frontend/.env` dan isi konfigurasi Firebase. Salin `backend/.env.example` menjadi `backend/.env`, lalu isi konfigurasi PostgreSQL, JWT, Firebase Project ID, serta kredensial Firebase Admin yang diperlukan.

Jalankan backend dari root:

```bash
npm run dev:backend
```

Di terminal terpisah, jalankan frontend:

```bash
npm run dev:frontend
```

Frontend berjalan di `http://localhost:5173`. Backend menggunakan port `5000`; nilai `PORT` pada `.env` saat ini belum digunakan. File `.env` berisi konfigurasi sensitif dan tidak boleh di-commit.

### Catatan operasional

- Backend memerlukan PostgreSQL dan kredensial Firebase Admin yang valid. Skema, akun admin awal, dan katalog diinisialisasi saat server dimulai.
- Endpoint API menggunakan prefiks `/api/v1`; endpoint yang dilindungi memerlukan Bearer token.
- Fitur slicing memerlukan binary OrcaSlicer. Lokasi yang digunakan saat ini adalah `C:\Program Files\OrcaSlicer\orca-slicer.exe` pada Windows atau `orca-slicer` pada Linux.
- Fitur chatbot memerlukan layanan AI yang sesuai dan dapat diakses melalui `AI_BASE_URL`.
- File job dan file sementara di `backend/storage/` serta `backend/temp/` tidak boleh di-commit.

## Pemeriksaan

Dengan backend berjalan, periksa health endpoint dan katalog:

```bash
curl http://localhost:5000/health
curl http://localhost:5000/api/v1/catalog
```

Jalankan tes dan build frontend dari root:

```bash
npm test
npm run build
```

Suite frontend menggunakan Vitest dan Testing Library. Backend belum memiliki suite tes otomatis yang menyeluruh. Pemeriksaan `npm run lint` dan `npm run format:check` masih memiliki temuan pada sejumlah file lama; periksa hasil terbaru sebelum menjadikannya gate rilis.

## Desain dan prinsip bisnis

Antarmuka menggunakan palet kobalt dan amber, dengan **Space Grotesk** untuk display, **IBM Plex Sans** untuk teks, dan **IBM Plex Mono** untuk data. Detail token dan gerak tersedia di [`frontend/DESIGN.md`](frontend/DESIGN.md). Animasi mengikuti preferensi `prefers-reduced-motion`.

Prinsip layanan yang dijaga dalam produk:

- Pelanggan menyediakan sendiri hardware server; ARS menyediakan jasa dan fabrikasi komponen sesuai layanan.
- Fokus layanan server pada infrastruktur onsite, on-premise, dan bare-metal.
- Estimasi dan biaya disampaikan secara transparan, tanpa kode promo atau diskon palsu.
- Status pekerjaan menggunakan informasi dan telemetri digital; dashboard tidak menampilkan live camera.
- Aplikasi aktif berada di `frontend/`; `html_archive/` hanya dipertahankan sebagai referensi.

Informasi produk, batasan bisnis, dan kebutuhan fungsional lebih lengkap tersedia di [`docs/PRD.md`](docs/PRD.md).
