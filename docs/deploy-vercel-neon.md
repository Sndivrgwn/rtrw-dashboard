# Panduan Deploy RTRw Studio Dashboard ke Vercel + Neon (PostgreSQL)

Dokumen ini merangkum seluruh langkah deploy **RTRw Studio Internal Web Dashboard** (Laravel 13 + Inertia React) ke **Vercel** menggunakan database **Neon PostgreSQL**.

---

## 1. File Konfigurasi yang Sudah Disiapkan

- [`api/index.php`](../api/index.php) — Entrypoint serverless PHP untuk Vercel (otomatis membuat folder `/tmp/views` & `/tmp/storage/framework/*` yang writable).
- [`vercel.json`](../vercel.json) — Konfigurasi runtime `vercel-php@0.7.3`, routing aset `/build/*` ke CDN Vercel, dan override cache path ke `/tmp`.
- [`.vercelignore`](../.vercelignore) — Mengabaikan `node_modules`, `tests`, `database.sqlite`, dan file lokal saat upload ke Vercel.
- [`bootstrap/app.php`](../bootstrap/app.php) & [`app/Providers/AppServiceProvider.php`](../app/Providers/AppServiceProvider.php) — `trustProxies(at: '*')` dan force HTTPS di production agar Inertia, Wayfinder, dan session cookie bekerja normal di balik proxy Vercel.
- [`routes/api.php`](../routes/api.php) — Endpoint HTTP cron `GET /api/v1/cron/ig-reminders` dengan proteksi `CRON_SECRET`.

---

## 2. Setup Database Neon (PostgreSQL)

1. Buat project baru di [console.neon.tech](https://console.neon.tech) (pilih region **Singapore / `ap-southeast-1`** agar latency paling rendah dari Indonesia).
2. Salin **Connection String** (pilih opsi **Pooled connection** untuk aplikasi, dan **Direct connection** jika ingin menjalankan migrasi):
   ```text
   postgresql://<user>:<password>@ep-xxxx-pooler.ap-southeast-1.aws.neon.tech/neondb?sslmode=require
   ```
3. Jalankan migrasi & seeder awal ke Neon dari lokal Anda (cukup sekali):
   ```bash
   # PowerShell (Windows)
   $env:DB_CONNECTION="pgsql"
   $env:DB_URL="postgresql://<user>:<password>@ep-xxxx.ap-southeast-1.aws.neon.tech/neondb?sslmode=require"
   $env:DB_SSLMODE="require"
   php artisan migrate --seed --force
   ```
   > Setelah selesai, akun default Super Admin (`admin@rtrwstudio.com` / `password`) dan 4 akun Core Team otomatis tersedia di Neon. **Segera ganti password setelah login pertama!**

---

## 3. Environment Variables di Vercel

Masuk ke **Vercel Project → Settings → Environment Variables** lalu tambahkan:

| Variable | Contoh Nilai | Keterangan |
| :--- | :--- | :--- |
| `APP_NAME` | `RTRw Studio` | Nama aplikasi |
| `APP_KEY` | `base64:...` | Ambil dari `php artisan key:generate --show` |
| `APP_URL` | `https://rtrw-dashboard.vercel.app` | URL domain production Vercel Anda |
| `VITE_APP_NAME` | `RTRw Studio` | Dipakai saat build Vite |
| `DB_CONNECTION` | `pgsql` | Driver PostgreSQL |
| `DB_URL` | `postgresql://...-pooler.../neondb?sslmode=require` | Connection string Pooled dari Neon |
| `DB_SSLMODE` | `require` | Wajib untuk koneksi TLS Neon |
| `CRON_SECRET` | `rtrw_cron_rahasia_32char` | Token acak untuk endpoint `/api/v1/cron/ig-reminders` |
| `FILESYSTEM_MEDIA_DISK` | `s3` *(lihat bagian 5)* | Gunakan `s3` (Cloudflare R2 / AWS S3) di Vercel |

---

## 4. Build & Deploy ke Vercel

1. Pastikan **Build Command** di Vercel Project Settings adalah:
   ```bash
   npm run build
   ```
   *(Output Directory biarkan kosong / default karena `vercel.json` sudah mengatur routing `/build/*` ke `/public/build/$1`.)*
2. Push repository ke GitHub dan hubungkan ke Vercel, **atau** deploy langsung via CLI:
   ```bash
   npx vercel --prod
   ```

---

## 5. Penting: Penyimpanan Upload Slide & Avatar di Vercel (S3 / Cloudflare R2)

Filesystem Vercel bersifat **read-only & ephemeral** — file yang di-upload ke disk `public` lokal tidak akan tersimpan permanen di Vercel.

Agar upload **slide Carousel IG** dan **avatar tim** tersimpan permanen:
1. Buat bucket gratis di **Cloudflare R2** (gratis 10 GB/bulan, tanpa biaya egress) atau AWS S3 / Supabase Storage.
2. Instal adapter Flysystem S3 di project:
   ```bash
   composer require league/flysystem-aws-s3-v3
   ```
3. Tambahkan Env Vars berikut di Vercel:
   ```env
   FILESYSTEM_MEDIA_DISK=s3
   AWS_ACCESS_KEY_ID=...
   AWS_SECRET_ACCESS_KEY=...
   AWS_DEFAULT_REGION=auto
   AWS_BUCKET=rtrw-studio-media
   AWS_ENDPOINT=https://<account-id>.r2.cloudflarestorage.com
   AWS_URL=https://media.rtrwstudio.com
   AWS_USE_PATH_STYLE_ENDPOINT=true
   ```
   Tidak perlu mengubah kode PHP apa pun karena seluruh controller media dan avatar sudah membaca `config('filesystems.media_disk')`.

---

## 6. Menjalankan Pengingat Jadwal IG (Cron Job)

Karena Vercel serverless tidak menjalankan daemon `php artisan schedule:run`, panggil endpoint HTTP cron berikut setiap 5–15 menit:

- **URL:** `GET https://rtrw-dashboard.vercel.app/api/v1/cron/ig-reminders`
- **Header:** `Authorization: Bearer <CRON_SECRET>`

Anda bisa memicu endpoint ini menggunakan:
- **cron-job.org** (gratis, mendukung interval 5 menit), atau
- **Vercel Cron Jobs** (pada paket Pro, tambahkan blok `crons` di `vercel.json`):
  ```json
  "crons": [
      {
          "path": "/api/v1/cron/ig-reminders",
          "schedule": "*/15 * * * *"
      }
  ]
  ```
