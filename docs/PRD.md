# PRD: ARS Precision Engineering & IT Operations Platform
**Document Version:** 1.0.0  
**Author / Engineering Lead:** Product & Operations Team — PT Andalan Rapi Sejahtera (ARS)  
**Status:** Approved for Implementation  
**Last Updated:** Mei 2025  

---

## 1. Project Overview & Executive Summary

### 1.1 Background & Problem Statement
Banyak perusahaan, startup, dan pengelola pusat data (*data center / private NOC*) di Indonesia menghadapi tantangan dalam merawat dan membangun infrastruktur komputasi *bare-metal* lokal. Ketergantungan berlebih pada *public cloud* luar negeri sering kali menimbulkan lonjakan biaya dan risiko kepatuhan kedaulatan data. Di saat yang sama, pemasangan rak server (*rackmount*) dan pengaturan sirkulasi udara sering terhambat oleh ketiadaan braket atau komponen *mounting* khusus yang sesuai dengan dimensi kabinet non-standar.

### 1.2 Product Vision
Platform web **PT Andalan Rapi Sejahtera (ARS)** adalah portal terpadu untuk penyediaan **Jasa Rekayasa & Onsite IT Server** (perakitan fisik, *cable management*, setup OS Linux *headless*, software RAID) dan **Fabrikasi Presisi Cetak 3D Industri** menggunakan armada *Bambu Lab P2S* (material teknis PETG-CF, ABS, toleransi ISO 2768-m).

### 1.3 Core Value Proposition
- **Transparansi Biaya & No Fake Discounts**: Tarif layanan baku tanpa kode promo palsu.
- **Client Hardware Independence**: Klien memiliki kendali 100% atas hardware; ARS murni menyediakan jasa tenaga ahli, alat perkakas khusus, dan komponen presisi cetak 3D.
- **Zero Public Cloud Dependency**: Fokus total pada keandalan infrastruktur *on-premise*, *co-location*, dan *bare-metal*.
- **Industrial Precision**: Estimasi fabrikasi berbasis parameter riil slicer Bambu Lab P2S (infill gyroid isotropik, gramatur, preset nozzle).

---

## 2. Target Audience & User Personas

1. **Enterprise IT Infrastructure Manager / Sysadmin**:
   - Membutuhkan bantuan teknisi bersertifikasi untuk *racking* server 1U–4U di lokasi (misal Gedung Cyber / IDC), penataan jalur kabel rapi (*trunking*), dan konfigurasi Linux Debian/Rocky OS dengan bonding ethernet & RAID.
2. **Hardware Engineer & R&D Prototyper**:
   - Membutuhkan braket penahan kipas *high-CFM*, penahan GPU/kartu ekspansi, atau ducting udara custom dengan ketahanan termal tinggi (PETG / PETG-CF) tanpa perlu berinvestasi pada mesin printer 3D industri sendiri.
3. **Internal ARS Operations & Slicing Admin**:
   - Membutuhkan antrean produksi terpusat untuk memetakan file STL/STEP pesanan ke printer Bambu Lab P2S yang sedang *idle*, memantau telemetri suhu extruder/bed, dan menjadwalkan teknisi lapangan.

---

## 3. Product Scope & Functional Modules

### Module 1: Public Web & Brand Identity (Clean Light Mode)
- **Homepage**: Menampilkan kapabilitas teknis (IT Support, Server Builder Onsite, 3D Printing), komitmen mutu ISO 2768-m, dan alur pemesanan. *Strict constraint: Tanpa klaim pengadaan part, tanpa pameran mesin/fasilitas yang tidak dimiliki, tanpa alamat bengkel fisik.*
- **Authentication**: Modul Login & Registrasi pengguna korporat/individu yang bersih, aman, dan responsif.

### Module 2: Slicing 3D Studio (Interactive Pre-print Configurator)
- **CAD Mesh Upload & Preview**: Upload format `.stl` / `.step` dengan visualisasi orientasi 3D.
- **Preset Resmi Bambu Lab P2S**:
  - `* 0.20mm Standard @BBL P2S` (Default rekomendasi braket server).
  - `0.08mm High Quality`, `0.12mm High Quality`, `0.16mm Standard/High Quality`, `0.20mm High Quality`, `0.24mm Standard`.
- **Infill & Material Controls**:
  - Pilihan material: PETG Technical Black, PETG-CF (Carbon Fiber), ABS Engineering, PLA+, PC/Nylon Tough.
  - Pilihan pola infill: Gyroid (rekomendasi peredam getaran server), Honeycomb, Cubic, Solid 100%.
  - Slider densitas infill: 15% – 100%.
- **Negative Constraints**: Dilarang menampilkan opsi *Tree Support* dan *Brim/Raft Alas* pada UI pelanggan (dikelola internal oleh slicer profile ARS).
- **Instant Cost Calculation**: Perhitungan transparan berbasis gramatur filamen dan estimasi waktu cetak.

### Module 3: AI Consultation Chatbot (Technical Estimator)
- **Persona**: *ARS Precision Technical Agent* (bahasa Indonesia formal/teknis).
- **Cakupan Konsultasi**: Perhitungan estimasi jasa perakitan server, rekomendasi pemilihan pola infill & material part 3D, dan panduan OS Linux bare-metal.
- **Rate-Limiting & WhatsApp Fallback**: Batas 5–8 giliran pesan. Jika kuota tercapai atau kebutuhan survei site survey khusus, wajib menampilkan tombol rute ke **WhatsApp Dispatch ARS (+62 812-5088-7490)** dengan pesan terisi otomatis (*pre-filled*).

### Module 4: Checkout, Billing & Official Invoice
- **Order Breakdown**: Pemisahan jelas antara Jasa Onsite Teknisi (misal: Racking 4U Server Rp 450.000) dan Jasa Fabrikasi 3D (misal: Braket PETG Rp 270.000). Total: Rp 720.000.
- **Negative Constraint**: Tidak ada input field *promo code / discount voucher*.
- **Official Invoice Generator**: Dokumen resmi ber-kop surat PT Andalan Rapi Sejahtera, memuat ID transaksi, rincian teknis, klausul tanggung jawab hardware klien, QR code verifikasi audit, dan status LUNAS.

### Module 5: Client Workspace & Order Tracking
- **Milestone Tracking**: Pelacakan status pesanan cetak dan kunjungan teknisi dari *Briefing*, *QC Toleransi ±0.02mm Lolos*, *Teknisi Menuju Lokasi*, hingga *Pengerjaan & BAST*.
- **Digital Telemetry Only**: Pemantauan murni via telemetri sensor (suhu nozzle, bed, status printer JKT-DC01). Dilarang menampilkan live camera stream fisik.

### Module 6: Onsite Technician Dispatch & SOW Log
- **Task Management**: Tiket penugasan teknisi (*Ticket ID*, nama teknisi, nomor kontak, jadwal kunjungan, durasi kerja 3 jam).
- **Scope of Work (SOW) Checklist**: Checklist interaktif untuk perakitan bracket, manajemen kabel silikon, instalasi Debian 12 / Rocky Linux headless, setup RAID software via `mdadm`, uji interface bonding dual-gigabit (LACP 802.3ad), dan thermal benchmark.
- **Digital BAST**: Tanda tangan digital Berita Acara Serah Terima pekerjaan onsite.

### Module 7: Admin Operations & Slicing Control Dashboard
- **Antrean Produksi Cetak**: Daftar antrean terperinci dengan nama file CAD, preset Bambu Lab P2S, material, pola & densitas infill, alokasi unit printer, dan status QC.
- **Telemetri Workshop**: Ringkasan status printer Bambu Lab P2S, A1 armada ARS dan ketersediaan teknisi onsite.

---

## 4. Technical Constraints & Business Rules

| Aturan Bisnis | Implementasi Sistem & Kebijakan |
|---|---|
| **Zero Hardware Procurement** | ARS tidak menjual part (prosesor, RAM, SSD, PSU, dll). Klien wajib menyediakan sendiri hardware yang akan dirakit. |
| **Zero Public Cloud** | Sistem tidak menawarkan atau mempromosikan AWS, Azure, atau GCP. Fokus pada bare-metal on-premise & private rack. |
| **No Live Camera Feeds** | Tidak ada CCTV / live camera stream pada dashboard; status diverifikasi via digital sensor telemetri. |
| **No Inter Font** | Seluruh UI wajib menggunakan kombinasi `Space Grotesk` (UI & Heading) dan `JetBrains Mono` (Data, Code, & Telemetri). |
| **Clean Light Aesthetics** | Palet dasar permukaan `#f9f9ff` / `#ffffff`, border `#e2e8f0`, warna aksen utama `#0062ff` (ARS Blue) dan `#f59e0b` (Amber Gold). |
| **Transparent Pricing** | Tarif tetap, tanpa fitur kode promo atau potongan harga tersembunyi. |

---

## 5. Non-Functional Requirements (NFR)

1. **Akurasi & Toleransi (Precision SLA)**: Komponen hasil fabrikasi 3D harus memenuhi toleransi mekanis ISO 2768-m (deviasi maksimal ±0.02mm).
2. **Kinerja & Responsivitas Antarmuka**: Waktu muat halaman < 1.5 detik; layout adaptif pada desktop 1440px / 1200px dan responsif.
3. **Keamanan & Audit**: Dokumen faktur dan BAST dilengkapi tanda tangan digital serta kode hash unik (SHA-256) untuk validasi keabsahan arsip B2B.
4. **Availability & Resilience**: Dashboard telemetri beroperasi 99.9% uptime dengan sinkronisasi status printer dan teknisi secara realtime.

---

## 6. Success Metrics & KPIs

- **Onsite SLA Achievement**: 100% kepatuhan terhadap checklist SOW dan nihil kunjungan ulang karena salah pasang.
- **Print Quality Pass Rate**: Tingkat lolos QC dimensi ISO 2768-m pada batch pertama > 98%.
- **Chatbot Escalation Efficiency**: > 80% calon klien berhasil mendapatkan rincian estimasi biaya secara mandiri sebelum terhubung ke WhatsApp Dispatch.
- **Invoice & BAST Turnaround**: Dokumen BAST dan invoice otomatis terbit dalam < 60 detik setelah pekerjaan selesai.
