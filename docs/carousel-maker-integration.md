# IG Carousel Maker — Two-Way Integration API Documentation

Panduan integrasi **Two-Way Sync (Pull & Push JSON + Slides)** antara aplikasi **IG Carousel Maker** (DB-less) dan **RTRw Studio Internal Web Dashboard** (Neon PostgreSQL).

---

## 1. Alur Kerja (Round-Trip Edit)

1. **Setup sekali oleh Super Admin:**
   - Buka Dashboard → **Team & Studio Settings** → tab **Webhooks & Integrations**.
   - Klik **Generate API Token** lalu salin token (`rtrw_...`).
   - Isi **IG Carousel Maker URL** (contoh: `https://carousel.rtrwstudio.com`) agar tombol **Open / Edit in Carousel Maker** muncul di setiap detail jadwal IG.
2. **Pull (Dashboard → Carousel Maker):**
   - Klik **Open / Edit in Carousel Maker** di Dashboard → membuka `?post_id=12&title=...&pillar=...`.
   - Carousel Maker memanggil `GET /api/v1/integrations/ig-posts/12`.
   - Jika `data.carousel_data` tidak `null`, Carousel Maker langsung mengimpor JSON tersebut ke editor!
3. **Push (Carousel Maker → Dashboard):**
   - **Save Draft JSON (cepat, tanpa render gambar):** kirim JSON ke `PUT /api/v1/integrations/ig-posts/{id}/carousel-data`.
   - **Export & Push Slides + JSON:** kirim `slides[]` (PNG/WebP) + `carousel_data` (JSON string) sekaligus ke `POST /api/v1/integrations/ig-posts/{id}/media` (`replace=1`) atau `POST /api/v1/integrations/ig-posts`.

---

## 2. Autentikasi & Rate Limit

Sertakan salah satu header berikut di setiap request `/api/v1/integrations/*`:

```http
Authorization: Bearer rtrw_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

atau:

```http
X-Studio-Token: rtrw_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

- **Rate limit:** `60 request / menit`.
- **Header wajib:** `Accept: application/json`.

---

## 3. Referensi Endpoint API

Base URL: `https://<domain-dashboard>/api/v1/integrations`

### 3.1. Daftar Jadwal IG Aktif (Dropdown Tujuan)

`GET /api/v1/integrations/ig-posts`

Mengembalikan maksimal 50 jadwal IG yang belum `published`, termasuk flag `has_carousel_data: true/false`.

---

### 3.2. Ambil Detail Post + Editable JSON (Pull untuk Auto-Import)

`GET /api/v1/integrations/ig-posts/{igPost}`

**Contoh Respons (`200 OK`):**

```json
{
  "data": {
    "id": 12,
    "title": "Integer Scaling & Pixel Art Tajam",
    "caption": "Kenapa sprite pixel art sering terlihat buram di layar ponsel?...",
    "format": "carousel",
    "pillar": "education",
    "status": "draft",
    "has_carousel_data": true,
    "carousel_data": {
      "title": "Integer Scaling & Pixel Art Tajam",
      "caption": "...",
      "captionOptions": [
        { "label": "Edukasi", "text": "..." },
        { "label": "Singkat", "text": "..." }
      ],
      "slides": [
        {
          "id": "slide-va-1796701570297-1",
          "name": "01-hook",
          "theme": "dark",
          "role": "cover",
          "layoutConfig": { "mode": "flex-col", "gap": 32 },
          "elements": []
        }
      ]
    },
    "slides_count": 5,
    "slides": [
      {
        "id": 41,
        "file_name": "01-hook.png",
        "sort_order": 0,
        "url": "https://.../01-hook.png"
      }
    ]
  }
}
```

---

### 3.3. Simpan Draft JSON Tanpa Render Gambar (Cloud Save)

`PUT /api/v1/integrations/ig-posts/{igPost}/carousel-data`

**Content-Type:** `application/json`

```json
{
  "sync_meta": true,
  "carousel_data": {
    "title": "Integer Scaling & Pixel Art Tajam",
    "caption": "Kenapa sprite pixel art sering terlihat buram...",
    "captionOptions": [],
    "slides": [
      { "id": "slide-1", "name": "01-hook", "elements": [] }
    ]
  }
}
```

- `carousel_data` (**wajib**, object/JSON string dengan minimal 1–10 item di `carousel_data.slides`).
- `sync_meta` (opsional, boolean): jika `true`, `title` dan `caption` di Dashboard otomatis diperbarui mengikuti `carousel_data.title` & `carousel_data.caption`.

---

### 3.4. Buat Jadwal IG Baru (+ JSON dan/atau Slides)

`POST /api/v1/integrations/ig-posts`

Mendukung `multipart/form-data` (untuk upload `slides[]` + `carousel_data` JSON string) **atau** `application/json` (untuk simpan draft `carousel_data` saja tanpa slide gambar).

| Field | Tipe | Wajib | Keterangan |
| :--- | :--- | :--- | :--- |
| `title` | `string` | Ya | Maks. 255 karakter |
| `carousel_data` | `object` / `json string` | Wajib jika `slides[]` kosong | Template JSON utuh dari Carousel Maker |
| `slides[]` | `file[]` | Wajib jika `carousel_data` kosong | 1–10 gambar (`jpg`, `jpeg`, `png`, `webp`), maks. 10MB/file |
| `caption` | `string` | Tidak | Jika kosong, otomatis fallback ke `carousel_data.caption` |
| `hashtags` | `string` | Tidak | Maks. 1.000 karakter |
| `format` | `string` | Tidak | Default `carousel` |
| `pillar` | `string` | Tidak | Default `education` (`devlog`, `portfolio`, `education`, `studio`) |
| `status` | `string` | Tidak | Default `draft` |

---

### 3.5. Upload / Timpa Slide + Simpan JSON pada Jadwal yang Sudah Ada

`POST /api/v1/integrations/ig-posts/{igPost}/media`

**Content-Type:** `multipart/form-data`

| Field | Tipe | Wajib | Keterangan |
| :--- | :--- | :--- | :--- |
| `slides[]` | `file[]` | Ya | 1–10 gambar hasil render Carousel Maker |
| `replace` | `1` / `0` | Tidak | Isi `1` untuk menghapus slide lama dan mengganti dengan hasil export terbaru |
| `carousel_data` | `json string` | Tidak | JSON terbaru dari editor agar desain tetap sinkron di Dashboard |
| `sync_meta` | `1` / `0` | Tidak | Jika `1`, ikut sinkronkan `title` & `caption` dari `carousel_data` |

---

## 4. Contoh Kode Integrasi (TypeScript / React)

### 4.1. Auto-Load JSON saat Dibuka dari Dashboard (`?post_id=...`)

```ts
const DASHBOARD_API = import.meta.env.VITE_RTRW_DASHBOARD_API;
const STUDIO_TOKEN = import.meta.env.VITE_RTRW_STUDIO_TOKEN;

export async function loadCarouselFromDashboard(postId: string | number) {
    const res = await fetch(`${DASHBOARD_API}/ig-posts/${postId}`, {
        headers: {
            Accept: 'application/json',
            Authorization: `Bearer ${STUDIO_TOKEN}`,
        },
    });

    if (!res.ok) {
        throw new Error(`Gagal memuat post #${postId} (${res.status})`);
    }

    const { data } = await res.json();
    return data; // data.carousel_data bisa langsung masuk ke fungsi importJson()
}
```

### 4.2. Save Draft JSON (Cepat, Tanpa Render PNG)

```ts
export async function saveDraftJsonToDashboard(
    postId: string | number,
    carouselJson: Record<string, unknown>,
) {
    const res = await fetch(
        `${DASHBOARD_API}/ig-posts/${postId}/carousel-data`,
        {
            method: 'PUT',
            headers: {
                Accept: 'application/json',
                'Content-Type': 'application/json',
                Authorization: `Bearer ${STUDIO_TOKEN}`,
            },
            body: JSON.stringify({
                sync_meta: true,
                carousel_data: carouselJson,
            }),
        },
    );

    if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message ?? `Gagal menyimpan draft (${res.status})`);
    }

    return res.json();
}
```

### 4.3. Export Slides PNG + Simpan JSON Sekaligus

```ts
export async function pushSlidesAndJsonToDashboard(options: {
    postId?: string | number | null;
    carouselJson: { title: string; caption?: string; slides: unknown[] };
    slideBlobs: Blob[];
    pillar?: 'devlog' | 'portfolio' | 'education' | 'studio';
}) {
    const formData = new FormData();
    formData.append('carousel_data', JSON.stringify(options.carouselJson));
    formData.append('sync_meta', '1');

    options.slideBlobs.forEach((blob, index) => {
        const num = String(index + 1).padStart(2, '0');
        formData.append(
            'slides[]',
            new File([blob], `slide-${num}.png`, { type: 'image/png' }),
        );
    });

    const isExisting = Boolean(options.postId);
    const endpoint = isExisting
        ? `${DASHBOARD_API}/ig-posts/${options.postId}/media`
        : `${DASHBOARD_API}/ig-posts`;

    if (isExisting) {
        formData.append('replace', '1');
    } else {
        formData.append('title', options.carouselJson.title);
        if (options.pillar) formData.append('pillar', options.pillar);
        formData.append('format', 'carousel');
        formData.append('status', 'draft');
    }

    const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
            Accept: 'application/json',
            Authorization: `Bearer ${STUDIO_TOKEN}`,
        },
        body: formData,
    });

    if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message ?? `Upload gagal (${res.status})`);
    }

    return res.json();
}
```
