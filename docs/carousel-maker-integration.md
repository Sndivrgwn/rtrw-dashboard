# IG Carousel Maker — Integration API Documentation

Panduan integrasi antara aplikasi **IG Carousel Maker** dan **RTRw Studio Internal Web Dashboard** (Opsi 1: Push API v1 + Deep Link).

---

## 1. Alur Kerja (Workflow)

1. **Setup sekali oleh Super Admin:**
   - Buka Dashboard → **Team & Studio Settings** → tab **Webhooks & Integrations**.
   - Klik **Generate API Token** lalu salin token (`rtrw_...`).
   - (Opsional) Isi **IG Carousel Maker URL** (contoh: `https://carousel.rtrwstudio.com` atau `http://localhost:5174`) agar tombol **Open in Carousel Maker** muncul di setiap detail jadwal IG.
2. **Desain & Export di IG Carousel Maker:**
   - Designer membuka Carousel Maker (langsung, atau lewat tombol **Open in Carousel Maker** dari Dashboard).
   - Setelah slide selesai, klik **Send to RTRw Dashboard**.
   - Carousel Maker mengirim gambar slide (`PNG` / `JPG` / `WebP`, maks. 10 slide) ke endpoint API Dashboard.
3. **Otomatis muncul di IG Scheduler:**
   - Slide langsung tersimpan di `ig_post_media` sesuai urutan pengiriman, siap di-preview, di-reorder, atau di-download `.ZIP` dari Dashboard.

---

## 2. Autentikasi & Rate Limit

Setiap request ke `/api/v1/integrations/*` **wajib** menyertakan salah satu header berikut:

```http
Authorization: Bearer rtrw_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

atau:

```http
X-Studio-Token: rtrw_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

- **Rate limit:** `60 request / menit`.
- **Format respons:** Selalu JSON (`Accept: application/json`).
- **CORS:** Semua path `api/*` menerima request lintas origin dari web app Carousel Maker secara default di Laravel.

---

## 3. Deep Link dari Dashboard ke Carousel Maker

Jika **IG Carousel Maker URL** sudah diisi di Studio Settings, tombol **Open in Carousel Maker** di `IgPostDrawer` akan membuka URL dengan query parameter berikut:

```text
https://carousel.rtrwstudio.com?post_id=12&title=Devlog%20%2312&pillar=devlog&format=carousel
```

| Parameter | Contoh | Keterangan |
| :--- | :--- | :--- |
| `post_id` | `12` | ID jadwal IG di Dashboard. Jika ada, Carousel Maker langsung push ke `POST /ig-posts/{post_id}/media`. |
| `title` | `Devlog #12` | Judul topik konten dari Dashboard. |
| `pillar` | `devlog` | Salah satu dari: `devlog`, `portfolio`, `education`, `studio`. |
| `format` | `carousel` | Salah satu dari: `single`, `carousel`, `reels`, `story`. |

---

## 4. Referensi Endpoint API

Base URL (sesuaikan dengan domain Dashboard):

```text
https://dashboard.rtrwstudio.com/api/v1/integrations
```

### 4.1. Ambil Daftar Jadwal IG Aktif (untuk Dropdown Tujuan)

`GET /api/v1/integrations/ig-posts`

Mengembalikan maksimal 50 jadwal IG yang belum berstatus `published` agar designer bisa memilih jadwal tujuan jika membuka Carousel Maker tanpa `post_id`.

**Contoh Respons (`200 OK`):**

```json
{
  "data": [
    {
      "id": 12,
      "title": "Devlog #12: Sistem Combat 2D di The 7 (Godot 4)",
      "caption": "Minggu ini tim RTRw Studio merombak state machine...",
      "hashtags": "#the7game #godot4 #rtrwstudio",
      "format": "carousel",
      "pillar": "devlog",
      "status": "scheduled",
      "scheduled_at": "2026-12-10T12:00:00+00:00",
      "slides_count": 0,
      "dashboard_url": "https://dashboard.rtrwstudio.com/ig-scheduler",
      "created_at": "2026-12-08T01:00:00+00:00",
      "updated_at": "2026-12-08T01:00:00+00:00"
    }
  ]
}
```

---

### 4.2. Buat Jadwal IG Baru Sekaligus Upload Slide

`POST /api/v1/integrations/ig-posts`

**Content-Type:** `multipart/form-data`

| Field | Tipe | Wajib | Default / Validasi |
| :--- | :--- | :--- | :--- |
| `title` | `string` | Ya | Maks. 255 karakter |
| `slides[]` | `file[]` | Ya | 1–10 gambar (`jpg`, `jpeg`, `png`, `webp`), maks. 10MB/file |
| `caption` | `string` | Tidak | Maks. 2.200 karakter |
| `hashtags` | `string` | Tidak | Maks. 1.000 karakter |
| `format` | `string` | Tidak | Default `carousel` (`single`, `carousel`, `reels`, `story`) |
| `pillar` | `string` | Tidak | Default `education` (`devlog`, `portfolio`, `education`, `studio`) |
| `status` | `string` | Tidak | Default `draft` (`idea`, `draft`, `review`, `scheduled`, `published`) |
| `scheduled_at` | `datetime` | Tidak | Format ISO 8601, misal `2026-12-12T19:00:00+07:00` |

**Contoh Respons (`201 Created`):**

```json
{
  "data": {
    "id": 15,
    "title": "5 Tips Optimasi Sprite 2D di Godot",
    "format": "carousel",
    "pillar": "education",
    "status": "draft",
    "slides_count": 3,
    "slides": [
      {
        "id": 41,
        "file_name": "slide-01.png",
        "sort_order": 0,
        "url": "https://dashboard.rtrwstudio.com/storage/ig-posts/15/..."
      }
    ],
    "dashboard_url": "https://dashboard.rtrwstudio.com/ig-scheduler"
  },
  "message": "IG post and carousel slides created successfully."
}
```

---

### 4.3. Lampirkan / Timpa Slide pada Jadwal IG yang Sudah Ada

`POST /api/v1/integrations/ig-posts/{igPost}/media`

**Content-Type:** `multipart/form-data`

| Field | Tipe | Wajib | Keterangan |
| :--- | :--- | :--- | :--- |
| `slides[]` | `file[]` | Ya | 1–10 gambar (`jpg`, `jpeg`, `png`, `webp`), maks. 10MB/file |
| `replace` | `boolean` (`1`/`0`) | Tidak | Default `0` (append). Isi `1` / `true` untuk menghapus slide lama dan menggantinya dengan hasil export terbaru. |

**Contoh Respons (`200 OK`):** Mengembalikan objek `data` yang sama dengan daftar `slides` terbaru dan `message: "Carousel slides uploaded successfully."`.

---

## 5. Contoh Kode Integrasi (JavaScript / TypeScript)

### 5.1. Membaca Deep Link di IG Carousel Maker

```ts
const params = new URLSearchParams(window.location.search);
const targetPostId = params.get('post_id'); // e.g. "12" atau null
const initialTitle = params.get('title') ?? '';
const initialPillar = params.get('pillar') ?? 'education';
```

### 5.2. Mengirim Slide dari Canvas / Blob ke RTRw Dashboard

```ts
const DASHBOARD_API = import.meta.env.VITE_RTRW_DASHBOARD_API;
// contoh: "https://dashboard.rtrwstudio.com/api/v1/integrations"
const STUDIO_TOKEN = import.meta.env.VITE_RTRW_STUDIO_TOKEN;

export async function pushCarouselToDashboard(options: {
    postId?: number | string | null;
    title: string;
    caption?: string;
    hashtags?: string;
    pillar?: 'devlog' | 'portfolio' | 'education' | 'studio';
    slideBlobs: Blob[];
    replaceExisting?: boolean;
}) {
    const formData = new FormData();

    options.slideBlobs.forEach((blob, index) => {
        const slideNumber = String(index + 1).padStart(2, '0');
        formData.append(
            'slides[]',
            new File([blob], `slide-${slideNumber}.png`, { type: 'image/png' }),
        );
    });

    const isAttachMode = Boolean(options.postId);
    const endpoint = isAttachMode
        ? `${DASHBOARD_API}/ig-posts/${options.postId}/media`
        : `${DASHBOARD_API}/ig-posts`;

    if (isAttachMode) {
        formData.append('replace', options.replaceExisting ? '1' : '0');
    } else {
        formData.append('title', options.title);
        if (options.caption) formData.append('caption', options.caption);
        if (options.hashtags) formData.append('hashtags', options.hashtags);
        if (options.pillar) formData.append('pillar', options.pillar);
        formData.append('format', 'carousel');
        formData.append('status', 'draft');
    }

    const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
            Accept: 'application/json',
            Authorization: `Bearer ${STUDIO_TOKEN}`,
        },
        body: formData,
    });

    if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        throw new Error(error.message ?? `Upload gagal (${response.status})`);
    }

    return response.json();
}
```

### 5.3. Uji Cepat via cURL

```bash
curl -X POST "http://127.0.0.1:8000/api/v1/integrations/ig-posts" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer rtrw_YOUR_TOKEN_HERE" \
  -F "title=Test Carousel dari CLI" \
  -F "pillar=devlog" \
  -F "slides[]=@./slide-01.png" \
  -F "slides[]=@./slide-02.png"
```

---

## 6. Kode Error Umum

| Status | Penyebab | Solusi |
| :--- | :--- | :--- |
| `401 Unauthorized` | Token tidak dikirim atau salah | Pastikan header `Authorization: Bearer <token>` atau `X-Studio-Token` sesuai dengan token di **Team → Webhooks & Integrations**. |
| `422 Unprocessable Entity` | Validasi gagal (misal > 10 slide, bukan gambar, atau `title` kosong) | Cek field `errors` pada JSON respons. Gunakan `replace=1` saat menimpa slide lama. |
| `404 Not Found` | `post_id` tidak ditemukan di Dashboard | Ambil ulang daftar post dari `GET /api/v1/integrations/ig-posts`. |
| `503 Service Unavailable` | Super Admin belum men-generate API token | Klik **Generate API Token** di Dashboard → Team → Webhooks & Integrations. |
