# ARS — Platform Digital PT Andalan Rapi Sejahtera

**Website:** [andalanrapisejahtera.com](https://andalanrapisejahtera.com/)

Platform web untuk membantu pelanggan ARS memesan fabrikasi komponen 3D khusus dan layanan rekayasa server onsite. Proyek ini berfokus pada satu kebutuhan yang jelas: **pelanggan, termasuk UMKM dan prototyper, memerlukan estimasi awal biaya dan waktu cetak 3D yang transparan sebelum mengajukan pesanan, tanpa proses konsultasi manual yang berulang.**

Website menyatukan kalkulator 3D slicing dan chatbot konsultasi teknis, lalu menghubungkan hasilnya ke katalog, keranjang, dan alur pemesanan.

## Pengguna dan masalah yang diselesaikan

**Pengguna utama:** pelanggan usaha kecil/menengah, engineer, dan prototyper yang membutuhkan komponen cetak 3D sesuai desain, namun belum memiliki printer atau keahlian mengoperasikan slicer.

**Masalah:** sebelum memesan, pelanggan sulit mengetahui pengaruh material dan konfigurasi terhadap biaya serta waktu cetak. Pertanyaan teknis juga sering perlu dijawab satu per satu oleh tim usaha.

**Solusi:** pelanggan mengunggah model, mengatur parameter cetak, dan menerima estimasi dari hasil OrcaSlicer. Chatbot membantu menjawab pertanyaan awal; hasil slicing dapat diteruskan ke keranjang untuk melanjutkan pemesanan.

## Fitur utama

### 1. Kalkulator 3D Slicing
- Unggah hingga 10 model **`.stl`** atau **`.3mf`** dan lihat pratinjau model.
- Atur material, warna, preset layer, pola infill, serta densitas infill.
- Backend menjalankan OrcaSlicer dan mengembalikan estimasi biaya, waktu cetak, penggunaan filamen, jumlah model, dan jumlah plate.
- Tambahkan konfigurasi yang sudah dihitung ke keranjang untuk meneruskan pemesanan.

### 2. Chatbot konsultasi teknis
- **ARS Tech Assistant** membantu pertanyaan awal seputar fabrikasi 3D dan kebutuhan server onsite.
- Pengguna dapat memulai dari contoh pertanyaan, melihat status saat balasan sedang diproses, dan menerima jawaban dari layanan AI.
- Jika layanan AI gagal, antarmuka menampilkan pesan kegagalan. Pengguna juga dapat meneruskan konsultasi ke WhatsApp.

### Fitur pendukung
Katalog, autentikasi, keranjang, checkout, pesanan, faktur, dan tiket layanan mendukung proses bisnis setelah pelanggan memperoleh informasi atau estimasi. Halaman utama juga menampilkan rekomendasi dan tren desain 3D dari layanan Data Science.

## Alur penggunaan

1. Buat akun atau masuk ke website.
2. Buka kalkulator cetak 3D, unggah file model, lalu pilih parameter yang sesuai.
3. Tekan **Mulai slicing**. Selama proses, website menampilkan indikator pemrosesan; jika berhasil, ringkasan biaya, waktu, filamen, dan detail job akan ditampilkan. Jika gagal, pesan kesalahan ditampilkan agar pengguna dapat memperbaiki input atau mencoba lagi.
4. Tinjau hasil dan tambahkan konfigurasi ke keranjang. Website memberi konfirmasi ketika berhasil.
5. Untuk pertanyaan atau bantuan memilih konfigurasi, buka konsultasi, tulis pesan atau pilih contoh pertanyaan, lalu lanjutkan ke WhatsApp bila dibutuhkan.

Tata letak responsif menggunakan breakpoint untuk layar ponsel dan desktop. Label, ringkasan konfigurasi, serta pesan status membantu pengguna memahami langkah dan hasil yang perlu ditinjau.

## Arsitektur dan teknologi

Frontend dan backend dikembangkan terpisah (*decoupled*) dan berkomunikasi melalui HTTP API. Frontend menggunakan Axios dengan URL dasar API dari konfigurasi aplikasi.

| Lapisan | Teknologi dan tanggung jawab |
| --- | --- |
| Frontend | React 18, Vite, Tailwind CSS, komponen UI bersama, Three.js, dan Axios |
| Backend | Node.js dan Express; endpoint REST menggunakan prefiks `/api/v1` |
| Data | PostgreSQL untuk data aplikasi dan Firebase untuk autentikasi |
| Slicing | OrcaSlicer untuk memproses model dan menghitung estimasi produksi |
| AI dan Data Science | Diakses melalui backend; frontend tidak menghubungi layanan AI secara langsung |

Backend menggunakan **Joi** untuk memvalidasi payload, termasuk permintaan chatbot, rekomendasi, dan slicing. Route AI meneruskan permintaan ke layanan AI/Data Science dan mengembalikan hasil melalui API. Jika layanan tidak dapat dijangkau, backend mengembalikan status `503`; kegagalan dari layanan diteruskan sebagai respons error yang dapat ditampilkan frontend.

Endpoint utama meliputi `/api/v1/slice`, `/api/v1/ai/chat`, `/api/v1/ai/recommend/3d`, `/api/v1/ai/recommend/3d/trending`, dan `/api/v1/ai/recommend/server`. Endpoint yang memerlukan autentikasi menerima Bearer token.

## Desain dan status kesiapan publik

Antarmuka menggunakan palet kobalt dan amber, tipografi **Space Grotesk**, **IBM Plex Sans**, dan **IBM Plex Mono**, serta mendukung tema terang/gelap dan `prefers-reduced-motion`. Detail sistem desain tersedia di [`frontend/DESIGN.md`](frontend/DESIGN.md). Mockup dan prototipe antarmuka (Stitch exports) tersedia di [`html_archive/_archive/stitch-exports`](html_archive/_archive/stitch-exports). Persetujuan kontrak API lintas tim masih perlu dicatat atau ditautkan bila diperlukan untuk verifikasi.

Repository ini dikelola dengan Git dan GitHub. Aplikasi di-deploy langsung pada **server milik UMKM (PT Andalan Rapi Sejahtera)** dan dapat diakses secara publik melalui **[https://andalanrapisejahtera.com/](https://andalanrapisejahtera.com/)**. Pastikan frontend, backend, database, serta layanan AI tetap terkonfigurasi pada lingkungan produksi agar seluruh fitur dapat digunakan melalui browser desktop maupun ponsel.

## Struktur proyek

```text
.
├─ backend/                    # Express API
│  ├─ src/config/               # PostgreSQL, skema, dan seed
│  ├─ src/modules/              # AI, auth, slicing, pesanan, katalog,
│  │                            # checkout, faktur, dan tiket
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

Prasyarat fitur: PostgreSQL, Firebase, OrcaSlicer, serta layanan AI yang dapat diakses backend. Dari direktori root, pasang dependency workspace:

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

- Skema database, akun admin awal, dan katalog diinisialisasi saat backend berjalan; pastikan PostgreSQL dan kredensial Firebase Admin valid.
- Fitur slicing memerlukan binary OrcaSlicer. Lokasi saat ini adalah `C:\Program Files\OrcaSlicer\orca-slicer.exe` pada Windows atau `orca-slicer` pada Linux.
- Fitur chatbot dan rekomendasi memerlukan layanan AI/Data Science yang dikonfigurasi melalui `AI_BASE_URL` (bawaan backend: `http://localhost:8000`).
- Jangan commit file rahasia `.env` atau file sementara dari `backend/storage/` dan `backend/temp/`.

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

## Prinsip layanan

- Pelanggan menyediakan sendiri hardware server; ARS menyediakan jasa dan fabrikasi komponen sesuai layanan.
- Fokus layanan server pada infrastruktur onsite, on-premise, dan bare-metal.
- Estimasi dan biaya disampaikan secara transparan, tanpa kode promo atau diskon palsu.
- Status pekerjaan menggunakan informasi dan telemetri digital; dashboard tidak menampilkan live camera.
- Aplikasi aktif berada di `frontend/`; `html_archive/` hanya dipertahankan sebagai referensi.

Kebutuhan produk dan batasan bisnis lebih lengkap tersedia di [`docs/PRD.md`](docs/PRD.md).
