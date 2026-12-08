# Product Requirements Document (PRD): RTRw Studio Internal Web Dashboard

**Versi Dokumen:** 1.1 (Updated UI/UX Design Direction)\
**Status:** Siap Implementasi (MVP)\
**Target Stack:** Laravel 11/12 + Inertia.js (React) + Tailwind CSS + MySQL/PostgreSQL\
**Tim Pengembang:** 5 Orang (RTRw Studio)

---

## 1. Ringkasan Eksekutif & Tujuan Produk

RTRw Studio membutuhkan pusat kendali operasional internal yang ringan, cepat, dan terpusat. Web dashboard ini dibangun di atas arsitektur **Modular Monolith** menggunakan **Laravel + Inertia.js (React)** untuk menyatukan alur kerja tim (5 anggota) dalam satu ekosistem tanpa kompleksitas API terpisah.

**Tujuan Utama (MVP):**

1. **Sentralisasi Operasional Studio:** Memantau progres proyek (pengembangan game 2D seperti *The 7* dan proyek website klien) serta tugas harian tim dalam satu layar.
2. **Manajemen Konten & Jadwal Posting Instagram:** Merencanakan, menjadwalkan, dan melacak kesiapan aset visual (terintegrasi dengan alur pembuatan *IG Carousel*) sebelum dipublikasikan.
3. **Antarmuka Modern Minimalist:** Menghadirkan pengalaman pengguna setara aplikasi SaaS modern yang bersih, minim distraksi, dan memanjakan mata (*high readability*).

---

## 2. Target Pengguna & Hak Akses (Role-Based Access Control)

Sistem menggunakan autentikasi internal berbasis email/password (Laravel Breeze/Fortify) tanpa registrasi publik terbuka.

| Role | Deskripsi Pengguna | Hak Akses Utama |
| :--- | :--- | :--- |
| **Super Admin (Founder/Lead)** | Pimpinan studio | Akses penuh ke seluruh modul, manajemen user/anggota tim, pengaturan sistem, dan approval konten IG. |
| **Core Team (Dev / Artist / Marketing)** | Anggota tim internal (5 orang) | Membuat/mengedit jadwal IG, mengunggah aset visual, mengelola status task proyek, dan melihat dashboard operasional. |

---

## 3. Prinsip & Spesifikasi Desain UI/UX (Modern Minimalist SaaS)

Mengacu pada standar desain *Modern Minimalist* yang bersih dan terstruktur, seluruh antarmuka wajib mengikuti aturan visual berikut:

### 3.1. Sistem Warna (Color Tokens)

* **Surface & Canvas:**
  * *Primary Background:* Off-White / Soft Alabaster (`#F8FAFC`) untuk area kerja utama agar mata tidak cepat lelah.
  * *Card & Container:* Pure White (`#FFFFFF`) dengan border tipis *hairline* (`1px solid #E2E8F0`) dan bayangan sangat halus (`shadow-xs`).
  * *Dark Accent Header (Opsional/Hero Banner):* Deep Obsidian (`#0F172A`) digunakan khusus pada bagian *Top Summary Banner* untuk memberikan kontras visual yang tegas pada metrik utama, sementara area kerja di bawahnya tetap putih bersih.
* **Brand & Action Colors:**
  * *Primary CTA (RTRw Royal Blue):* `#2563EB` (Hover: `#1D4ED8`) untuk tombol aksi utama seperti `+ Create Post`.
  * *Secondary Action:* Pure White `#FFFFFF` dengan border `#E2E8F0` dan teks gelap `#0F172A`.
* **Semantic Status Pills (Soft Pastel Badges):**
  * *Draft / Idea:* Background `#F1F5F9`, Teks `#475569`
  * *In Review:* Background `#FEF3C7`, Teks `#B45309`
  * *Scheduled:* Background `#DBEAFE`, Teks `#1D4ED8`
  * *Published / Ready:* Background `#DCFCE7`, Teks `#15803D`

### 3.2. Tipografi & Hierarki Visual

* **Font Family:** `Plus Jakarta Sans` atau `Inter` (Sans-serif geometris modern).
* **Angka Metrik (KPI):** Menggunakan fitur `tabular-nums` dengan ukuran besar (`28px - 32px`, `font-bold`, `#0F172A`) agar angka sejajar rapi dan mudah dipindai sekilas.
* **Breadcrumb & Sub-header:** Menggunakan navigasi breadcrumb kecil di atas judul halaman (contoh: `IG Scheduler > Overview > Calendar`) diikuti sub-judul deskriptif berwarna abu-abu lembut (`#64748B`).

### 3.3. Pola Tata Letak (Layout Architecture)

1. **Slim Icon-Only Left Sidebar (`64px` width):**
   * Navigasi kiri yang sangat ramping dengan ikon minimalis (Lucide Icons) dan tooltip saat di-hover, memaksimalkan ruang horizontal untuk kalender dan tabel.
   * Bagian atas: Logo RTRw Studio; Bagian tengah: Menu utama (*Dashboard*, *IG Scheduler*, *Projects*, *Team*); Bagian bawah: Pengaturan & Avatar profil pengguna.
2. **Top Header & Sub-Navigation Tabs:**
   * Baris atas berisi *Global Search Bar* ringan (`Cmd+K`) dan tombol CTA utama (`+ Create Post`).
   * Di bawah judul halaman terdapat *Segmented Tab Navigation* (contoh: `Overview` | `Calendar` | `Board` | `Assets`) serta deretan *Pill Filter Dropdowns* (`Channel: Instagram`, `Pillar: All`, `Date Range`).
3. **KPI Cards dengan Mini Sparkline / Trend Pill:**
   * Kartu metrik menggunakan tata letak bersih: Judul metrik di kiri atas, *Trend Badge* kecil di kanan atas (misal `+24%` hijau pastel), angka besar di kiri bawah, dan grafik garis mini (*sparkline*) di kanan bawah.
4. **Borderless Clean Data Rows & Card Grid:**
   * Menghindari garis vertikal tabel yang kaku. Daftar konten IG menggunakan baris putih bersih dengan pemisah horizontal tipis (`#F1F5F9`), dilengkapi avatar PIC bulat kecil, badge status pastel, dan tombol aksi cepat di sisi kanan.

---

## 4. Ruang Lingkup Fitur (Scope MVP)

### 4.1. Modul 1: Dashboard Ringkasan Eksekutif (Overview Dashboard)

* **Top Hero / KPI Section (4 Kartu Metrik Utama):**
  * **Konten Terjadwal (Minggu Ini):** Total postingan *Scheduled* beserta *sparkline* tren mingguan.
  * **Butuh Review:** Jumlah draf IG yang menunggu persetujuan Lead.
  * **Proyek Aktif:** Jumlah proyek studio yang sedang berjalan (*Game Dev* & *Web Client*).
  * **Task Mendekati Deadline:** Tugas tim dengan tenggat waktu `< 3 hari`.
* **Analitik & Distribusi Konten (2 Kolom):**
  * *Kiri (Donut Chart Minimalis):* Proporsi Pilar Konten IG bulan ini (*Game Devlog*, *Web Portfolio*, *Edukasi/Carousel*, *Studio Culture*).
  * *Kanan (Smooth Line Chart):* Grafik konsistensi publikasi konten vs target mingguan studio.
* **Recent & Upcoming Posts Table:** Daftar 5 jadwal postingan IG terdekat lengkap dengan thumbnail mini, judul topik, format (*Carousel/Single*), tanggal tayang, avatar PIC, dan status pill.

### 4.2. Modul 2: Manajemen & Jadwal Posting Instagram (IG Content Scheduler)

* **Tampilan Multi-View (Terintegrasi via Tab):**
  * **Calendar View:** Grid kalender bulanan/mingguan minimalis dengan kartu item kecil berwarna lembut sesuai pilar konten. Klik tanggal kosong langsung membuka *Slide-over Drawer* pembuatan jadwal.
  * **Board / Pipeline View:** Kolom Kanban bersih (*Idea* → *Drafting* → *In Review* → *Scheduled* → *Published*) dengan dukungan *drag-and-drop*.
* **Slide-Over Drawer / Form Detail Konten IG:**
  * Menggunakan panel geser kanan (*Slide-over Drawer*) atau modal bersih sehingga pengguna tidak kehilangan konteks halaman utama.
  * **Field Utama:** Judul Topik, Format (*Single*, *Carousel*, *Reels*, *Story*), Pilar Konten, Tanggal & Jam Tayang (WIB), dan PIC (*Copywriter* & *Designer*).
  * **Caption & Hashtag Editor:** Textarea bersih dengan penghitung karakter (`0 / 2.200`) dan tombol **Copy Caption** sekali klik.
  * **Carousel Asset Manager & Live Preview:** Area *drag-and-drop* unggah gambar (maks. 10 slide), pengurutan ulang slide, dan tombol **Download All (.ZIP)** untuk kebutuhan unggah manual saat hari-H.

### 4.3. Modul 3: Pelacakan Proyek & Tugas Ringan (Projects & Tasks)

* **Direktori Proyek (Card Grid View):** Menampilkan kartu proyek aktif RTRw Studio (misal: *The 7 - Godot 4* dan *Website Klien*) lengkap dengan *progress bar* tipis, daftar avatar anggota yang terlibat, link repository/staging, dan status pill.
* **Quick Task List:** Daftar tugas harian yang terhubung ke proyek tertentu dengan filter per anggota tim.

### 4.4. Modul 4: Manajemen Tim & Pengaturan (Team & Settings)

* Pengaturan profil anggota tim (5 orang), divisi (*Game Dev*, *Web Dev*, *2D Art*), dan avatar.
* Konfigurasi **Webhook Notifikasi (Discord / WhatsApp)** untuk pengingat otomatis 1 jam sebelum jadwal posting IG tayang.

---

## 5. Spesifikasi Teknis & Arsitektur (Laravel + Inertia)

### 5.1. Tech Stack & UI Libraries

* **Backend:** Laravel 11/12 (PHP 8.2+)
* **Frontend:** React.js (`@inertiajs/react`) + TypeScript
* **Styling & Komponen UI:** Tailwind CSS + **Shadcn UI** (sangat cocok untuk gaya *Modern Minimalist* berbasis Radix UI, *clean borders*, *slide-over sheets*, dan *pill dropdowns*).
* **Ikon & Visualisasi Data:** `lucide-react` (ikon garis tipis 1.5px) dan `recharts` atau `tremor` (untuk *sparkline* dan *donut chart* minimalis).
* **Drag-and-Drop:** `@dnd-kit/core` (untuk mengurutkan slide carousel IG dan kartu Kanban).

### 5.2. Struktur Skema Database (Ringkasan Tabel)

1. **`users`**: `id`, `name`, `email`, `password`, `role` (`admin`, `member`), `division`, `avatar_path`, `timestamps`
2. **`ig_posts`**: `id`, `title`, `caption`, `hashtags`, `format` (`single`, `carousel`, `reels`, `story`), `pillar` (`devlog`, `portfolio`, `education`, `studio`), `status` (`idea`, `draft`, `review`, `scheduled`, `published`), `scheduled_at`, `published_at`, `instagram_url`, `copywriter_id`, `designer_id`, `created_by`, `timestamps`
3. **`ig_post_media`**: `id`, `ig_post_id`, `file_path`, `file_name`, `sort_order`, `timestamps`
4. **`projects`**: `id`, `name`, `type` (`game`, `website`), `status` (`planning`, `in_progress`, `review`, `completed`), `progress` (0-100), `external_link`, `deadline`, `timestamps`
5. **`tasks`**: `id`, `project_id`, `assignee_id`, `title`, `status` (`todo`, `doing`, `done`), `due_date`, `timestamps`

---

## 6. Tahapan Rilis (Milestones)

| Fase | Target Deliverable | Estimasi Waktu |
| :--- | :--- | :--- |
| **Fase 1: Design System & Auth** | Setup Laravel + Inertia React + Shadcn UI, implementasi *Slim Sidebar*, *Color Tokens*, dan sistem login tim. | Minggu 1 |
| **Fase 2: Core IG Scheduler** | CRUD jadwal IG via *Slide-over Drawer*, upload & reorder slide carousel, serta fitur *Copy Caption* + *Download ZIP*. | Minggu 2 |
| **Fase 3: Calendar & Overview UI** | Kalender bulanan/mingguan, kartu KPI dengan *sparkline*, *Donut Chart* pilar konten, dan modul *Projects & Tasks*. | Minggu 3 |
| **Fase 4: Scheduler & Deployment** | Laravel Cron Job untuk pengingat jadwal IG ke Discord/Email, optimasi gambar, dan rilis ke server produksi. | Minggu 4 |