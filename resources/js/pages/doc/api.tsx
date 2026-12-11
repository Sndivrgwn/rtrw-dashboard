import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    BookOpen,
    Check,
    Copy,
    Download,
    KeyRound,
    Loader2,
    Play,
    ShieldCheck,
    Terminal,
} from 'lucide-react';
import { useState } from 'react';
import AppLogo from '@/components/app-logo';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { dashboard, home, login } from '@/routes';
import { index as blogIndex } from '@/routes/blog';
import { index as teamIndex } from '@/routes/team';

type Props = {
    baseUrl: string;
    openApiUrl: string;
    hasIntegrationToken: boolean;
    enums: {
        formats: string[];
        pillars: string[];
        statuses: string[];
    };
};

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';

type ParamRow = {
    name: string;
    location: 'path' | 'query' | 'body' | 'form-data';
    type: string;
    required: boolean;
    description: string;
};

type EndpointDoc = {
    id: string;
    group:
        | 'Blog Public'
        | 'Blog Management'
        | 'Carousel Integration'
        | 'Cron & Automation';
    method: HttpMethod;
    path: string;
    summary: string;
    description: string;
    auth: 'Public' | 'Integration Token' | 'Cron Secret';
    rateLimit?: string;
    contentType?: string;
    params?: ParamRow[];
    curl: (baseUrl: string) => string;
    js: (baseUrl: string) => string;
    php: (baseUrl: string) => string;
    responseStatus: string;
    responseExample: string;
    tryable?: boolean;
};

const METHOD_BADGE: Record<HttpMethod, string> = {
    GET: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
    POST: 'bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/30',
    PUT: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30',
    DELETE: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30',
};

const SAMPLE_IG_POST = `{
  "data": {
    "id": 12,
    "title": "Devlog #12: Sistem Combat 2D di The 7",
    "caption": "Breakdown animasi frame-by-frame!",
    "hashtags": "#the7game #godot4 #rtrwstudio",
    "format": "carousel",
    "pillar": "devlog",
    "status": "draft",
    "scheduled_at": "2026-12-15T12:00:00+00:00",
    "has_carousel_data": true,
    "carousel_data": {
      "title": "Devlog #12",
      "slides": [{ "heading": "Slide 1", "body": "..." }]
    },
    "slides_count": 2,
    "slides": [
      {
        "id": 41,
        "file_name": "slide-01.png",
        "sort_order": 0,
        "url": "https://example.com/storage/ig-posts/12/slide-01.png"
      }
    ],
    "dashboard_url": "https://example.com/ig-scheduler",
    "created_at": "2026-12-11T06:00:00+00:00",
    "updated_at": "2026-12-11T06:05:00+00:00"
  }
}`;

export default function ApiDocs({
    baseUrl,
    openApiUrl,
    hasIntegrationToken,
    enums,
}: Props) {
    const { auth, name } = usePage().props;
    const appName = typeof name === 'string' && name ? name : 'RTRw Studio';

    const [copiedKey, setCopiedKey] = useState<string | null>(null);
    const [activeLang, setActiveLang] = useState<
        Record<string, 'curl' | 'js' | 'php'>
    >({});
    const [tryToken, setTryToken] = useState('');
    const [tryLoading, setTryLoading] = useState<string | null>(null);
    const [tryResults, setTryResults] = useState<
        Record<string, { status: number; body: string }>
    >({});

    const apiBase = `${baseUrl}/api`;

    const endpoints: EndpointDoc[] = [
        {
            id: 'blog-list-posts',
            group: 'Blog Public',
            method: 'GET',
            path: '/api/v1/blog/posts',
            summary: 'List Published Blog Posts',
            description:
                'Mengambil daftar artikel blog yang sudah berstatus PUBLISHED dengan dukungan pagination, filter kategori, tag, dan pencarian. Tidak memerlukan token (endpoint publik).',
            auth: 'Public',
            rateLimit: '60 req / menit',
            tryable: true,
            params: [
                {
                    name: 'category',
                    location: 'query',
                    type: 'string (slug)',
                    required: false,
                    description: 'Filter artikel berdasarkan slug kategori (misal: `devlog`).',
                },
                {
                    name: 'tag',
                    location: 'query',
                    type: 'string',
                    required: false,
                    description: 'Filter artikel berdasarkan tag (misal: `laravel`).',
                },
                {
                    name: 'search',
                    location: 'query',
                    type: 'string',
                    required: false,
                    description: 'Cari kata kunci di judul atau ringkasan artikel.',
                },
                {
                    name: 'per_page',
                    location: 'query',
                    type: 'integer (1–50)',
                    required: false,
                    description: 'Jumlah artikel per halaman. Default: `10`.',
                },
                {
                    name: 'page',
                    location: 'query',
                    type: 'integer',
                    required: false,
                    description: 'Nomor halaman pagination. Default: `1`.',
                },
            ],
            curl: (url) => `curl -X GET "${url}/api/v1/blog/posts?per_page=10&category=devlog" \\
  -H "Accept: application/json"`,
            js: (url) => `const res = await fetch("${url}/api/v1/blog/posts?per_page=10", {
  headers: { "Accept": "application/json" },
});
const { data, meta } = await res.json();`,
            php: (url) => `$response = Http::acceptJson()
    ->get('${url}/api/v1/blog/posts', ['per_page' => 10]);`,
            responseStatus: '200 OK',
            responseExample: `{
  "data": [
    {
      "id": 1,
      "title": "Membangun Sistem Combat 2D yang Responsif di Godot 4",
      "slug": "membangun-sistem-combat-2d-yang-responsif-di-godot-4",
      "excerpt": "Bagaimana tim RTRw Studio merancang state machine...",
      "thumbnail_url": null,
      "status": "PUBLISHED",
      "tags": ["godot4", "gamedev", "devlog"],
      "reading_time_minutes": 2,
      "seo": {
        "meta_title": "Membangun Sistem Combat 2D Responsif di Godot 4 | RTRw Studio",
        "meta_description": "Pelajari cara tim RTRw Studio merancang state machine..."
      },
      "category": { "id": 1, "name": "Devlog", "slug": "devlog" },
      "author": { "id": 1, "name": "RTRw Lead", "avatar_path": null },
      "published_at": "2026-12-08T06:00:00+00:00"
    }
  ],
  "meta": { "current_page": 1, "last_page": 1, "per_page": 10, "total": 2 }
}`,
        },
        {
            id: 'blog-show-post',
            group: 'Blog Public',
            method: 'GET',
            path: '/api/v1/blog/posts/{slug}',
            summary: 'Get Blog Post by Slug',
            description:
                'Mengambil detail lengkap satu artikel blog berstatus PUBLISHED berdasarkan URL slug-nya, termasuk konten HTML, SEO metadata, penulis, dan kategori.',
            auth: 'Public',
            rateLimit: '60 req / menit',
            params: [
                {
                    name: 'slug',
                    location: 'path',
                    type: 'string',
                    required: true,
                    description: 'URL slug unik artikel blog.',
                },
            ],
            curl: (url) => `curl -X GET "${url}/api/v1/blog/posts/arsitektur-dashboard-modern-laravel-inertia-react" \\
  -H "Accept: application/json"`,
            js: (url) => `const res = await fetch("${url}/api/v1/blog/posts/arsitektur-dashboard-modern-laravel-inertia-react", {
  headers: { "Accept": "application/json" },
});
const { data } = await res.json();`,
            php: (url) => `$response = Http::acceptJson()
    ->get('${url}/api/v1/blog/posts/arsitektur-dashboard-modern-laravel-inertia-react');`,
            responseStatus: '200 OK',
            responseExample: `{
  "data": {
    "id": 2,
    "title": "Arsitektur Dashboard Modern dengan Laravel 13, Inertia v3, dan React",
    "slug": "arsitektur-dashboard-modern-laravel-inertia-react",
    "content": "<h2>Mengapa Memilih Inertia?</h2><p>...</p>",
    "status": "PUBLISHED",
    "tags": ["laravel", "inertia", "react"],
    "reading_time_minutes": 1
  }
}`,
        },
        {
            id: 'blog-list-categories',
            group: 'Blog Public',
            method: 'GET',
            path: '/api/v1/blog/categories',
            summary: 'List Blog Categories',
            description:
                'Mengambil semua kategori blog beserta jumlah artikel terpublikasi (`posts_count`) pada masing-masing kategori.',
            auth: 'Public',
            rateLimit: '60 req / menit',
            tryable: true,
            curl: (url) => `curl -X GET "${url}/api/v1/blog/categories" \\
  -H "Accept: application/json"`,
            js: (url) => `const res = await fetch("${url}/api/v1/blog/categories", {
  headers: { "Accept": "application/json" },
});
const { data } = await res.json();`,
            php: (url) => `$response = Http::acceptJson()
    ->get('${url}/api/v1/blog/categories');`,
            responseStatus: '200 OK',
            responseExample: `{
  "data": [
    { "id": 1, "name": "Devlog", "slug": "devlog", "posts_count": 1 },
    { "id": 2, "name": "Engineering", "slug": "engineering", "posts_count": 1 }
  ]
}`,
        },
        {
            id: 'blog-create-post',
            group: 'Blog Management',
            method: 'POST',
            path: '/api/v1/integrations/blog/posts',
            summary: 'Create Blog Post',
            description:
                'Membuat artikel blog baru secara programatik (via n8n, script CMS, atau integrasi eksternal). Slug dibuat otomatis jika kosong dan konten HTML disanitasi otomatis.',
            auth: 'Integration Token',
            rateLimit: '60 req / menit',
            contentType: 'application/json atau multipart/form-data',
            params: [
                {
                    name: 'title',
                    location: 'body',
                    type: 'string (max:255)',
                    required: true,
                    description: 'Judul artikel.',
                },
                {
                    name: 'content',
                    location: 'body',
                    type: 'string (HTML)',
                    required: true,
                    description: 'Konten artikel (HTML akan disanitasi otomatis).',
                },
                {
                    name: 'slug',
                    location: 'body',
                    type: 'string (unique)',
                    required: false,
                    description: 'Slug URL kustom. Jika kosong, otomatis dari `title`.',
                },
                {
                    name: 'status',
                    location: 'body',
                    type: 'enum (DRAFT | PUBLISHED)',
                    required: false,
                    description: 'Default: `DRAFT`.',
                },
                {
                    name: 'category_id',
                    location: 'body',
                    type: 'integer',
                    required: false,
                    description: 'ID kategori dari `/api/v1/blog/categories`.',
                },
                {
                    name: 'tags',
                    location: 'body',
                    type: 'string[] | CSV string',
                    required: false,
                    description: 'Daftar tag (maksimal 15 tag).',
                },
                {
                    name: 'thumbnail / thumbnail_url',
                    location: 'form-data',
                    type: 'file | URL string',
                    required: false,
                    description: 'Upload file gambar (maks 5MB) atau kirim URL thumbnail.',
                },
                {
                    name: 'meta_title / meta_description',
                    location: 'body',
                    type: 'string',
                    required: false,
                    description: 'Metadata SEO opsional.',
                },
            ],
            curl: (url) => `curl -X POST "${url}/api/v1/integrations/blog/posts" \\
  -H "Authorization: Bearer YOUR_INTEGRATION_TOKEN" \\
  -H "Content-Type: application/json" \\
  -H "Accept: application/json" \\
  -d '{"title":"Rilis v1.2","content":"<p>Fitur baru telah rilis.</p>","status":"PUBLISHED","tags":["release"]}'`,
            js: (url) => `await fetch("${url}/api/v1/integrations/blog/posts", {
  method: "POST",
  headers: {
    "Authorization": "Bearer YOUR_INTEGRATION_TOKEN",
    "Content-Type": "application/json",
    "Accept": "application/json",
  },
  body: JSON.stringify({
    title: "Rilis v1.2",
    content: "<p>Fitur baru telah rilis.</p>",
    status: "PUBLISHED",
    tags: ["release"],
  }),
});`,
            php: (url) => `Http::withToken($token)->acceptJson()
    ->post('${url}/api/v1/integrations/blog/posts', [
        'title' => 'Rilis v1.2',
        'content' => '<p>Fitur baru telah rilis.</p>',
        'status' => 'PUBLISHED',
        'tags' => ['release'],
    ]);`,
            responseStatus: '201 Created',
            responseExample: `{
  "data": { "id": 10, "title": "Rilis v1.2", "slug": "rilis-v1-2", "status": "PUBLISHED" },
  "message": "Blog post created successfully."
}`,
        },
        {
            id: 'blog-update-post',
            group: 'Blog Management',
            method: 'PUT',
            path: '/api/v1/integrations/blog/posts/{post}',
            summary: 'Update Blog Post',
            description:
                'Memperbarui sebagian atau seluruh field artikel blog berdasarkan ID. Mengubah status dari `DRAFT` ke `PUBLISHED` otomatis mengisi `published_at`.',
            auth: 'Integration Token',
            rateLimit: '60 req / menit',
            contentType: 'application/json',
            params: [
                {
                    name: 'post',
                    location: 'path',
                    type: 'integer',
                    required: true,
                    description: 'ID artikel blog.',
                },
                {
                    name: 'title / content / status / tags / seo',
                    location: 'body',
                    type: 'partial fields',
                    required: false,
                    description: 'Kirim hanya field yang ingin diperbarui.',
                },
            ],
            curl: (url) => `curl -X PUT "${url}/api/v1/integrations/blog/posts/10" \\
  -H "Authorization: Bearer YOUR_INTEGRATION_TOKEN" \\
  -H "Content-Type: application/json" \\
  -H "Accept: application/json" \\
  -d '{"status":"PUBLISHED"}'`,
            js: (url) => `await fetch("${url}/api/v1/integrations/blog/posts/10", {
  method: "PUT",
  headers: {
    "Authorization": "Bearer YOUR_INTEGRATION_TOKEN",
    "Content-Type": "application/json",
    "Accept": "application/json",
  },
  body: JSON.stringify({ status: "PUBLISHED" }),
});`,
            php: (url) => `Http::withToken($token)->acceptJson()
    ->put('${url}/api/v1/integrations/blog/posts/10', [
        'status' => 'PUBLISHED',
    ]);`,
            responseStatus: '200 OK',
            responseExample: `{
  "data": { "id": 10, "status": "PUBLISHED" },
  "message": "Blog post updated successfully."
}`,
        },
        {
            id: 'blog-delete-post',
            group: 'Blog Management',
            method: 'DELETE',
            path: '/api/v1/integrations/blog/posts/{post}',
            summary: 'Delete Blog Post',
            description:
                'Menghapus artikel blog beserta file thumbnail terkait dari storage secara permanen.',
            auth: 'Integration Token',
            rateLimit: '60 req / menit',
            params: [
                {
                    name: 'post',
                    location: 'path',
                    type: 'integer',
                    required: true,
                    description: 'ID artikel blog yang akan dihapus.',
                },
            ],
            curl: (url) => `curl -X DELETE "${url}/api/v1/integrations/blog/posts/10" \\
  -H "Authorization: Bearer YOUR_INTEGRATION_TOKEN" \\
  -H "Accept: application/json"`,
            js: (url) => `await fetch("${url}/api/v1/integrations/blog/posts/10", {
  method: "DELETE",
  headers: {
    "Authorization": "Bearer YOUR_INTEGRATION_TOKEN",
    "Accept": "application/json",
  },
});`,
            php: (url) => `Http::withToken($token)->acceptJson()
    ->delete('${url}/api/v1/integrations/blog/posts/10');`,
            responseStatus: '200 OK',
            responseExample: `{
  "message": "Blog post deleted successfully."
}`,
        },
        {
            id: 'list-ig-posts',
            group: 'Carousel Integration',
            method: 'GET',
            path: '/api/v1/integrations/ig-posts',
            summary: 'List Non-Published IG Posts',
            description:
                'Mengambil hingga 50 jadwal konten Instagram yang belum berstatus published, diurutkan berdasarkan jadwal terdekat. Cocok dipakai oleh aplikasi Carousel Maker untuk memilih post yang sudah ada.',
            auth: 'Integration Token',
            rateLimit: '60 req / menit',
            tryable: true,
            curl: (url) => `curl -X GET "${url}/api/v1/integrations/ig-posts" \\
  -H "Authorization: Bearer YOUR_INTEGRATION_TOKEN" \\
  -H "Accept: application/json"`,
            js: (url) => `const res = await fetch("${url}/api/v1/integrations/ig-posts", {
  headers: {
    "Authorization": "Bearer YOUR_INTEGRATION_TOKEN",
    "Accept": "application/json",
  },
});
const { data } = await res.json();`,
            php: (url) => `use Illuminate\\Support\\Facades\\Http;

$response = Http::withToken($token)
    ->acceptJson()
    ->get('${url}/api/v1/integrations/ig-posts');`,
            responseStatus: '200 OK',
            responseExample: `{
  "data": [
    {
      "id": 12,
      "title": "Devlog #12: Sistem Combat 2D di The 7",
      "format": "carousel",
      "pillar": "devlog",
      "status": "scheduled",
      "has_carousel_data": true,
      "slides_count": 5,
      "scheduled_at": "2026-12-15T12:00:00+00:00"
    }
  ]
}`,
        },
        {
            id: 'show-ig-post',
            group: 'Carousel Integration',
            method: 'GET',
            path: '/api/v1/integrations/ig-posts/{igPost}',
            summary: 'Get Single IG Post Detail',
            description:
                'Mengambil detail satu konten IG lengkap beserta `carousel_data` JSON yang dapat diedit dan daftar URL slide yang sudah diunggah.',
            auth: 'Integration Token',
            rateLimit: '60 req / menit',
            params: [
                {
                    name: 'igPost',
                    location: 'path',
                    type: 'integer',
                    required: true,
                    description: 'ID konten Instagram.',
                },
            ],
            curl: (url) => `curl -X GET "${url}/api/v1/integrations/ig-posts/12" \\
  -H "Authorization: Bearer YOUR_INTEGRATION_TOKEN" \\
  -H "Accept: application/json"`,
            js: (url) => `const res = await fetch("${url}/api/v1/integrations/ig-posts/12", {
  headers: {
    "Authorization": "Bearer YOUR_INTEGRATION_TOKEN",
    "Accept": "application/json",
  },
});
const { data } = await res.json();`,
            php: (url) => `$response = Http::withToken($token)
    ->acceptJson()
    ->get('${url}/api/v1/integrations/ig-posts/12');`,
            responseStatus: '200 OK',
            responseExample: SAMPLE_IG_POST,
        },
        {
            id: 'store-ig-post',
            group: 'Carousel Integration',
            method: 'POST',
            path: '/api/v1/integrations/ig-posts',
            summary: 'Create IG Post + Slides / Carousel JSON',
            description:
                'Membuat jadwal konten IG baru sekaligus mengunggah gambar slide (`slides[]`) dan/atau menyimpan template `carousel_data` JSON. Minimal salah satu dari `slides` atau `carousel_data` wajib dikirim.',
            auth: 'Integration Token',
            rateLimit: '60 req / menit',
            contentType: 'multipart/form-data atau application/json',
            params: [
                {
                    name: 'title',
                    location: 'form-data',
                    type: 'string (max:255)',
                    required: true,
                    description: 'Judul konten Instagram.',
                },
                {
                    name: 'caption',
                    location: 'form-data',
                    type: 'string (max:2200)',
                    required: false,
                    description:
                        'Caption post. Jika kosong, akan diambil otomatis dari `carousel_data.caption` bila tersedia.',
                },
                {
                    name: 'hashtags',
                    location: 'form-data',
                    type: 'string (max:1000)',
                    required: false,
                    description: 'Daftar hashtag dipisahkan spasi.',
                },
                {
                    name: 'format',
                    location: 'form-data',
                    type: `enum (${enums.formats.join(' | ')})`,
                    required: false,
                    description: 'Default: `carousel`.',
                },
                {
                    name: 'pillar',
                    location: 'form-data',
                    type: `enum (${enums.pillars.join(' | ')})`,
                    required: false,
                    description: 'Default: `education`.',
                },
                {
                    name: 'status',
                    location: 'form-data',
                    type: `enum (${enums.statuses.join(' | ')})`,
                    required: false,
                    description: 'Default: `draft`.',
                },
                {
                    name: 'scheduled_at',
                    location: 'form-data',
                    type: 'ISO-8601 datetime',
                    required: false,
                    description: 'Tanggal & waktu jadwal publikasi.',
                },
                {
                    name: 'carousel_data',
                    location: 'form-data',
                    type: 'object | JSON string',
                    required: false,
                    description:
                        'Wajib jika `slides` tidak dikirim. Maksimal 10 slide di `carousel_data.slides`.',
                },
                {
                    name: 'slides[]',
                    location: 'form-data',
                    type: 'file[] (jpg/png/webp, max 10MB)',
                    required: false,
                    description:
                        'Wajib jika `carousel_data` tidak dikirim. Maksimal 10 file.',
                },
            ],
            curl: (url) => `curl -X POST "${url}/api/v1/integrations/ig-posts" \\
  -H "Authorization: Bearer YOUR_INTEGRATION_TOKEN" \\
  -H "Accept: application/json" \\
  -F "title=5 Prinsip Clean UI Dashboard" \\
  -F "pillar=education" \\
  -F "status=draft" \\
  -F "slides[]=@slide-1.png" \\
  -F "slides[]=@slide-2.png"`,
            js: (url) => `const form = new FormData();
form.append("title", "5 Prinsip Clean UI Dashboard");
form.append("pillar", "education");
form.append("slides[]", file1);

const res = await fetch("${url}/api/v1/integrations/ig-posts", {
  method: "POST",
  headers: {
    "Authorization": "Bearer YOUR_INTEGRATION_TOKEN",
    "Accept": "application/json",
  },
  body: form,
});`,
            php: (url) => `$response = Http::withToken($token)
    ->acceptJson()
    ->attach('slides[]', file_get_contents('slide-1.png'), 'slide-1.png')
    ->post('${url}/api/v1/integrations/ig-posts', [
        'title' => '5 Prinsip Clean UI Dashboard',
        'pillar' => 'education',
    ]);`,
            responseStatus: '201 Created',
            responseExample: SAMPLE_IG_POST,
        },
        {
            id: 'update-carousel-data',
            group: 'Carousel Integration',
            method: 'PUT',
            path: '/api/v1/integrations/ig-posts/{igPost}/carousel-data',
            summary: 'Save Editable Carousel JSON',
            description:
                'Menyimpan draft `carousel_data` JSON pada konten IG yang sudah ada tanpa perlu merender ulang gambar slide.',
            auth: 'Integration Token',
            rateLimit: '60 req / menit',
            contentType: 'application/json',
            params: [
                {
                    name: 'igPost',
                    location: 'path',
                    type: 'integer',
                    required: true,
                    description: 'ID konten Instagram.',
                },
                {
                    name: 'carousel_data',
                    location: 'body',
                    type: 'object',
                    required: true,
                    description:
                        'Harus memiliki `slides` array berisi 1 sampai 10 slide.',
                },
                {
                    name: 'sync_meta',
                    location: 'body',
                    type: 'boolean',
                    required: false,
                    description:
                        'Jika `true`, akan ikut memperbarui `title` dan `caption` post dari `carousel_data`.',
                },
            ],
            curl: (url) => `curl -X PUT "${url}/api/v1/integrations/ig-posts/12/carousel-data" \\
  -H "Authorization: Bearer YOUR_INTEGRATION_TOKEN" \\
  -H "Content-Type: application/json" \\
  -H "Accept: application/json" \\
  -d '{"sync_meta":true,"carousel_data":{"title":"Devlog #12","slides":[{"heading":"Slide 1"}]}}'`,
            js: (url) => `await fetch("${url}/api/v1/integrations/ig-posts/12/carousel-data", {
  method: "PUT",
  headers: {
    "Authorization": "Bearer YOUR_INTEGRATION_TOKEN",
    "Content-Type": "application/json",
    "Accept": "application/json",
  },
  body: JSON.stringify({
    sync_meta: true,
    carousel_data: {
      title: "Devlog #12",
      slides: [{ heading: "Slide 1" }],
    },
  }),
});`,
            php: (url) => `$response = Http::withToken($token)
    ->acceptJson()
    ->put('${url}/api/v1/integrations/ig-posts/12/carousel-data', [
        'sync_meta' => true,
        'carousel_data' => [
            'title' => 'Devlog #12',
            'slides' => [['heading' => 'Slide 1']],
        ],
    ]);`,
            responseStatus: '200 OK',
            responseExample: `{
  "data": { "id": 12, "has_carousel_data": true },
  "message": "Carousel JSON saved successfully."
}`,
        },
        {
            id: 'store-ig-media',
            group: 'Carousel Integration',
            method: 'POST',
            path: '/api/v1/integrations/ig-posts/{igPost}/media',
            summary: 'Upload or Replace Carousel Slides',
            description:
                'Menambahkan slide gambar baru atau mengganti seluruh slide lama (`replace=true`) pada konten IG tertentu. Opsional dapat sekaligus menyimpan `carousel_data`.',
            auth: 'Integration Token',
            rateLimit: '60 req / menit',
            contentType: 'multipart/form-data',
            params: [
                {
                    name: 'igPost',
                    location: 'path',
                    type: 'integer',
                    required: true,
                    description: 'ID konten Instagram.',
                },
                {
                    name: 'slides[]',
                    location: 'form-data',
                    type: 'file[] (min:1, max:10)',
                    required: true,
                    description:
                        'File gambar JPG/PNG/WEBP (maks 10MB per file). Total slide pada post tidak boleh melebihi 10 kecuali `replace=true`.',
                },
                {
                    name: 'replace',
                    location: 'form-data',
                    type: 'boolean',
                    required: false,
                    description:
                        'Jika `true`, semua slide lama akan dihapus sebelum menyimpan slide baru.',
                },
                {
                    name: 'carousel_data',
                    location: 'form-data',
                    type: 'JSON string',
                    required: false,
                    description: 'Opsional: perbarui `carousel_data` sekaligus.',
                },
                {
                    name: 'sync_meta',
                    location: 'form-data',
                    type: 'boolean',
                    required: false,
                    description:
                        'Opsional: sinkronkan `title` & `caption` dari `carousel_data`.',
                },
            ],
            curl: (url) => `curl -X POST "${url}/api/v1/integrations/ig-posts/12/media" \\
  -H "Authorization: Bearer YOUR_INTEGRATION_TOKEN" \\
  -H "Accept: application/json" \\
  -F "replace=1" \\
  -F "slides[]=@slide-01.png" \\
  -F "slides[]=@slide-02.png"`,
            js: (url) => `const form = new FormData();
form.append("replace", "1");
form.append("slides[]", slideFile);

await fetch("${url}/api/v1/integrations/ig-posts/12/media", {
  method: "POST",
  headers: {
    "Authorization": "Bearer YOUR_INTEGRATION_TOKEN",
    "Accept": "application/json",
  },
  body: form,
});`,
            php: (url) => `$response = Http::withToken($token)
    ->acceptJson()
    ->attach('slides[]', file_get_contents('slide-01.png'), 'slide-01.png')
    ->post('${url}/api/v1/integrations/ig-posts/12/media', [
        'replace' => true,
    ]);`,
            responseStatus: '200 OK',
            responseExample: `{
  "data": { "id": 12, "slides_count": 2 },
  "message": "Carousel slides uploaded successfully."
}`,
        },
        {
            id: 'cron-ig-reminders',
            group: 'Cron & Automation',
            method: 'GET',
            path: '/api/v1/cron/ig-reminders',
            summary: 'Trigger IG Schedule Reminders',
            description:
                'Endpoint yang dipanggil oleh Vercel Cron atau scheduler eksternal untuk menjalankan perintah Artisan `ig:send-reminders` dan mengirim notifikasi webhook (Discord/WhatsApp).',
            auth: 'Cron Secret',
            curl: (url) => `curl -X GET "${url}/api/v1/cron/ig-reminders" \\
  -H "Authorization: Bearer YOUR_CRON_SECRET" \\
  -H "Accept: application/json"`,
            js: (url) => `await fetch("${url}/api/v1/cron/ig-reminders", {
  headers: {
    "Authorization": "Bearer YOUR_CRON_SECRET",
    "Accept": "application/json",
  },
});`,
            php: (url) => `$response = Http::withToken(config('services.cron.secret'))
    ->get('${url}/api/v1/cron/ig-reminders');`,
            responseStatus: '200 OK',
            responseExample: `{
  "status": "ok",
  "output": "Reminder checks completed."
}`,
        },
    ];

    const handleCopy = async (key: string, text: string) => {
        if (typeof navigator === 'undefined' || !navigator.clipboard) {
            return;
        }
        try {
            await navigator.clipboard.writeText(text);
            setCopiedKey(key);
            setTimeout(() => setCopiedKey(null), 1800);
        } catch {
            // Clipboard unavailable
        }
    };

    const handleTryEndpoint = async (endpoint: EndpointDoc) => {
        setTryLoading(endpoint.id);
        try {
            const response = await fetch(`${baseUrl}${endpoint.path}`, {
                method: endpoint.method,
                headers: {
                    Accept: 'application/json',
                    ...(tryToken.trim()
                        ? { Authorization: `Bearer ${tryToken.trim()}` }
                        : {}),
                },
            });
            const text = await response.text();
            let formatted = text;
            try {
                formatted = JSON.stringify(JSON.parse(text), null, 2);
            } catch {
                // Keep raw text
            }
            setTryResults((prev) => ({
                ...prev,
                [endpoint.id]: {
                    status: response.status,
                    body: formatted,
                },
            }));
        } catch (error) {
            setTryResults((prev) => ({
                ...prev,
                [endpoint.id]: {
                    status: 0,
                    body:
                        error instanceof Error
                            ? error.message
                            : 'Request failed',
                },
            }));
        } finally {
            setTryLoading(null);
        }
    };

    const grouped = {
        'Blog Public': endpoints.filter((e) => e.group === 'Blog Public'),
        'Blog Management': endpoints.filter(
            (e) => e.group === 'Blog Management',
        ),
        'Carousel Integration': endpoints.filter(
            (e) => e.group === 'Carousel Integration',
        ),
        'Cron & Automation': endpoints.filter(
            (e) => e.group === 'Cron & Automation',
        ),
    };

    return (
        <>
            <Head title={`API Documentation — ${appName}`}>
                <meta
                    head-key="description"
                    name="description"
                    content={`Dokumentasi REST API v1 ${appName} untuk integrasi Carousel Maker dan otomatisasi jadwal konten.`}
                />
            </Head>

            <div className="flex min-h-svh flex-col bg-background text-foreground">
                {/* Sticky Top Header */}
                <header className="sticky top-0 z-20 border-b border-border bg-card/90 backdrop-blur-md">
                    <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
                        <div className="flex items-center gap-4">
                            <Link href={home()} className="flex items-center">
                                <AppLogo />
                            </Link>
                            <span className="hidden rounded-full border border-primary/20 bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary sm:inline-flex">
                                API v1 Docs
                            </span>
                        </div>

                        <div className="flex items-center gap-2">
                            <Button
                                asChild
                                variant="ghost"
                                size="sm"
                                className="hidden rounded-lg text-muted-foreground hover:text-foreground md:inline-flex"
                            >
                                <Link href={blogIndex()}>Blog &amp; Berita</Link>
                            </Button>
                            <Button
                                asChild
                                variant="outline"
                                size="sm"
                                className="rounded-lg text-xs"
                            >
                                <a
                                    href={openApiUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    <Download className="size-3.5" />
                                    <span className="hidden sm:inline">
                                        OpenAPI JSON
                                    </span>
                                </a>
                            </Button>
                            {auth.user ? (
                                <Button
                                    asChild
                                    size="sm"
                                    className="rounded-lg bg-primary text-primary-foreground hover:bg-[#1D4ED8]"
                                >
                                    <Link href={dashboard()}>
                                        Dashboard
                                        <ArrowRight className="size-4" />
                                    </Link>
                                </Button>
                            ) : (
                                <Button
                                    asChild
                                    size="sm"
                                    variant="outline"
                                    className="rounded-lg"
                                >
                                    <Link href={login()}>Team Sign In</Link>
                                </Button>
                            )}
                        </div>
                    </div>
                </header>

                {/* Main 2-Column Docs Layout */}
                <div className="mx-auto flex w-full max-w-7xl flex-1 gap-8 px-4 py-8 sm:px-6">
                    {/* Left Sticky TOC Sidebar */}
                    <aside className="sticky top-24 hidden h-[calc(100vh-7rem)] w-64 shrink-0 overflow-y-auto pr-2 lg:block">
                        <nav className="space-y-6 text-sm">
                            <div>
                                <p className="mb-2 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                                    Panduan Awal
                                </p>
                                <ul className="space-y-1">
                                    <li>
                                        <a
                                            href="#overview"
                                            className="block rounded-lg px-2.5 py-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                                        >
                                            Overview &amp; Base URL
                                        </a>
                                    </li>
                                    <li>
                                        <a
                                            href="#authentication"
                                            className="block rounded-lg px-2.5 py-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                                        >
                                            Autentikasi &amp; Rate Limit
                                        </a>
                                    </li>
                                </ul>
                            </div>

                            {(
                                Object.entries(grouped) as [
                                    string,
                                    EndpointDoc[],
                                ][]
                            ).map(([groupName, items]) => (
                                <div key={groupName}>
                                    <p className="mb-2 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                                        {groupName}
                                    </p>
                                    <ul className="space-y-1">
                                        {items.map((item) => (
                                            <li key={item.id}>
                                                <a
                                                    href={`#${item.id}`}
                                                    className="flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                                                >
                                                    <span
                                                        className={cn(
                                                            'w-10 shrink-0 rounded border px-1 py-0.5 text-center text-[10px] font-bold',
                                                            METHOD_BADGE[
                                                                item.method
                                                            ],
                                                        )}
                                                    >
                                                        {item.method}
                                                    </span>
                                                    <span className="truncate">
                                                        {item.summary}
                                                    </span>
                                                </a>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            ))}

                            <div>
                                <p className="mb-2 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                                    Referensi
                                </p>
                                <ul className="space-y-1">
                                    <li>
                                        <a
                                            href="#error-codes"
                                            className="block rounded-lg px-2.5 py-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                                        >
                                            Kode Status &amp; Error
                                        </a>
                                    </li>
                                </ul>
                            </div>
                        </nav>
                    </aside>

                    {/* Right Content Column */}
                    <main className="min-w-0 flex-1 space-y-10 pb-16">
                        {/* Overview Section */}
                        <section id="overview" className="scroll-mt-24">
                            <div className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                                <BookOpen className="size-3.5" />
                                REST API Reference
                            </div>
                            <h1 className="mt-4 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                                {appName} API Documentation
                            </h1>
                            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                                Integrasikan aplikasi eksternal seperti Carousel
                                Maker atau automation pipeline dengan dashboard{' '}
                                {appName}. Semua response menggunakan format{' '}
                                <code className="rounded bg-muted px-1.5 py-0.5 text-xs text-foreground">
                                    application/json
                                </code>
                                .
                            </p>

                            {/* Base URL Card */}
                            <div className="mt-6 flex flex-col justify-between gap-3 rounded-xl border border-border bg-card p-4 shadow-xs sm:flex-row sm:items-center">
                                <div className="min-w-0">
                                    <p className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                                        Base URL
                                    </p>
                                    <code className="mt-1 block truncate font-mono text-sm font-semibold text-foreground">
                                        {apiBase}
                                    </code>
                                </div>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    className="shrink-0 rounded-lg text-xs"
                                    onClick={() => handleCopy('base', apiBase)}
                                >
                                    {copiedKey === 'base' ? (
                                        <>
                                            <Check className="size-3.5 text-emerald-600" />
                                            Tersalin
                                        </>
                                    ) : (
                                        <>
                                            <Copy className="size-3.5" />
                                            Salin Base URL
                                        </>
                                    )}
                                </Button>
                            </div>
                        </section>

                        {/* Authentication Section */}
                        <section
                            id="authentication"
                            className="scroll-mt-24 rounded-xl border border-border bg-card p-6 shadow-xs"
                        >
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <div className="flex items-center gap-2.5">
                                    <div className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                                        <KeyRound className="size-4.5" />
                                    </div>
                                    <div>
                                        <h2 className="text-lg font-bold text-foreground">
                                            Autentikasi &amp; Rate Limiting
                                        </h2>
                                        <p className="text-xs text-muted-foreground">
                                            Gunakan Bearer Token atau header
                                            kustom pada setiap request.
                                        </p>
                                    </div>
                                </div>
                                <span
                                    className={cn(
                                        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium',
                                        hasIntegrationToken
                                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                                            : 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
                                    )}
                                >
                                    <ShieldCheck className="size-3.5" />
                                    {hasIntegrationToken
                                        ? 'Integration Token Aktif'
                                        : 'Token Belum Dikonfigurasi'}
                                </span>
                            </div>

                            <div className="mt-5 grid gap-4 md:grid-cols-2">
                                <div className="rounded-lg border border-border bg-muted/30 p-4">
                                    <p className="text-xs font-semibold text-foreground">
                                        Opsi 1: Authorization Header (Disarankan)
                                    </p>
                                    <pre className="mt-2 overflow-x-auto rounded-md bg-slate-950 p-3 text-xs text-slate-100">
                                        <code>
                                            Authorization: Bearer rtrw_xxxxxxxxx
                                        </code>
                                    </pre>
                                </div>
                                <div className="rounded-lg border border-border bg-muted/30 p-4">
                                    <p className="text-xs font-semibold text-foreground">
                                        Opsi 2: Custom Studio Header
                                    </p>
                                    <pre className="mt-2 overflow-x-auto rounded-md bg-slate-950 p-3 text-xs text-slate-100">
                                        <code>
                                            X-Studio-Token: rtrw_xxxxxxxxx
                                        </code>
                                    </pre>
                                </div>
                            </div>

                            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                                <p>
                                    Rate limit integrasi:{' '}
                                    <strong className="text-foreground">
                                        60 request / menit
                                    </strong>
                                    . Token dapat dikelola &amp; di-rotate di
                                    halaman Team Settings.
                                </p>
                                {auth.user && (
                                    <Link
                                        href={teamIndex()}
                                        className="font-medium text-primary hover:underline"
                                    >
                                        Kelola Token di Team Settings &rarr;
                                    </Link>
                                )}
                            </div>
                        </section>

                        {/* Endpoint Cards */}
                        <div className="space-y-8">
                            {endpoints.map((endpoint) => {
                                const lang = activeLang[endpoint.id] ?? 'curl';
                                const codeText =
                                    lang === 'curl'
                                        ? endpoint.curl(baseUrl)
                                        : lang === 'js'
                                          ? endpoint.js(baseUrl)
                                          : endpoint.php(baseUrl);
                                const tryResult = tryResults[endpoint.id];

                                return (
                                    <section
                                        key={endpoint.id}
                                        id={endpoint.id}
                                        className="scroll-mt-24 overflow-hidden rounded-xl border border-border bg-card shadow-xs"
                                    >
                                        {/* Endpoint Header */}
                                        <div className="border-b border-border bg-muted/30 px-5 py-4">
                                            <div className="flex flex-wrap items-center justify-between gap-3">
                                                <div className="flex flex-wrap items-center gap-2.5">
                                                    <span
                                                        className={cn(
                                                            'rounded-md border px-2 py-0.5 font-mono text-xs font-bold',
                                                            METHOD_BADGE[
                                                                endpoint.method
                                                            ],
                                                        )}
                                                    >
                                                        {endpoint.method}
                                                    </span>
                                                    <code className="font-mono text-sm font-semibold text-foreground">
                                                        {endpoint.path}
                                                    </code>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <span className="rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">
                                                        {endpoint.auth}
                                                    </span>
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="icon"
                                                        className="size-7"
                                                        onClick={() =>
                                                            handleCopy(
                                                                `path-${endpoint.id}`,
                                                                `${baseUrl}${endpoint.path}`,
                                                            )
                                                        }
                                                        title="Salin URL endpoint"
                                                    >
                                                        {copiedKey ===
                                                        `path-${endpoint.id}` ? (
                                                            <Check className="size-3.5 text-emerald-600" />
                                                        ) : (
                                                            <Copy className="size-3.5" />
                                                        )}
                                                    </Button>
                                                </div>
                                            </div>
                                            <h3 className="mt-2 text-base font-bold text-foreground">
                                                {endpoint.summary}
                                            </h3>
                                            <p className="mt-1 text-sm text-muted-foreground">
                                                {endpoint.description}
                                            </p>
                                        </div>

                                        {/* Endpoint Body */}
                                        <div className="space-y-6 p-5">
                                            {/* Parameters Table */}
                                            {endpoint.params &&
                                                endpoint.params.length > 0 && (
                                                    <div>
                                                        <div className="mb-2 flex items-center justify-between">
                                                            <h4 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                                                                Parameters /
                                                                Body
                                                            </h4>
                                                            {endpoint.contentType && (
                                                                <span className="font-mono text-[11px] text-muted-foreground">
                                                                    {
                                                                        endpoint.contentType
                                                                    }
                                                                </span>
                                                            )}
                                                        </div>
                                                        <div className="overflow-x-auto rounded-lg border border-border">
                                                            <table className="w-full text-left text-xs">
                                                                <thead className="border-b border-border bg-muted/40 text-muted-foreground">
                                                                    <tr>
                                                                        <th className="px-3 py-2 font-semibold">
                                                                            Field
                                                                        </th>
                                                                        <th className="px-3 py-2 font-semibold">
                                                                            Tipe
                                                                        </th>
                                                                        <th className="px-3 py-2 font-semibold">
                                                                            Keterangan
                                                                        </th>
                                                                    </tr>
                                                                </thead>
                                                                <tbody className="divide-y divide-border">
                                                                    {endpoint.params.map(
                                                                        (
                                                                            param,
                                                                        ) => (
                                                                            <tr
                                                                                key={
                                                                                    param.name
                                                                                }
                                                                            >
                                                                                <td className="px-3 py-2.5 align-top font-mono whitespace-nowrap">
                                                                                    <span className="font-semibold text-foreground">
                                                                                        {
                                                                                            param.name
                                                                                        }
                                                                                    </span>
                                                                                    {param.required && (
                                                                                        <span className="ml-1.5 rounded bg-destructive/10 px-1 py-0.5 text-[10px] font-semibold text-destructive">
                                                                                            wajib
                                                                                        </span>
                                                                                    )}
                                                                                    <span className="mt-0.5 block text-[10px] text-muted-foreground">
                                                                                        {
                                                                                            param.location
                                                                                        }
                                                                                    </span>
                                                                                </td>
                                                                                <td className="px-3 py-2.5 align-top font-mono text-[11px] text-muted-foreground">
                                                                                    {
                                                                                        param.type
                                                                                    }
                                                                                </td>
                                                                                <td className="px-3 py-2.5 align-top text-muted-foreground">
                                                                                    {
                                                                                        param.description
                                                                                    }
                                                                                </td>
                                                                            </tr>
                                                                        ),
                                                                    )}
                                                                </tbody>
                                                            </table>
                                                        </div>
                                                    </div>
                                                )}

                                            {/* Code Snippets & Response */}
                                            <div className="grid gap-4 xl:grid-cols-2">
                                                {/* Request Snippet */}
                                                <div className="flex flex-col overflow-hidden rounded-lg border border-slate-800 bg-slate-950">
                                                    <div className="flex items-center justify-between border-b border-slate-800 px-3 py-2">
                                                        <div className="flex items-center gap-1">
                                                            {(
                                                                [
                                                                    'curl',
                                                                    'js',
                                                                    'php',
                                                                ] as const
                                                            ).map((tab) => (
                                                                <button
                                                                    key={tab}
                                                                    type="button"
                                                                    onClick={() =>
                                                                        setActiveLang(
                                                                            (
                                                                                prev,
                                                                            ) => ({
                                                                                ...prev,
                                                                                [endpoint.id]:
                                                                                    tab,
                                                                            }),
                                                                        )
                                                                    }
                                                                    className={cn(
                                                                        'rounded px-2 py-1 text-[11px] font-medium transition-colors',
                                                                        lang ===
                                                                            tab
                                                                            ? 'bg-slate-800 text-white'
                                                                            : 'text-slate-400 hover:text-slate-200',
                                                                    )}
                                                                >
                                                                    {tab ===
                                                                    'curl'
                                                                        ? 'cURL'
                                                                        : tab ===
                                                                            'js'
                                                                          ? 'JavaScript'
                                                                          : 'Laravel PHP'}
                                                                </button>
                                                            ))}
                                                        </div>
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                handleCopy(
                                                                    `code-${endpoint.id}`,
                                                                    codeText,
                                                                )
                                                            }
                                                            className="inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] text-slate-400 hover:bg-slate-800 hover:text-white"
                                                        >
                                                            {copiedKey ===
                                                            `code-${endpoint.id}` ? (
                                                                <>
                                                                    <Check className="size-3 text-emerald-400" />
                                                                    Disalin
                                                                </>
                                                            ) : (
                                                                <>
                                                                    <Copy className="size-3" />
                                                                    Salin
                                                                </>
                                                            )}
                                                        </button>
                                                    </div>
                                                    <pre className="flex-1 overflow-x-auto p-3.5 font-mono text-xs leading-relaxed text-slate-100">
                                                        <code>{codeText}</code>
                                                    </pre>
                                                </div>

                                                {/* Response Example */}
                                                <div className="flex flex-col overflow-hidden rounded-lg border border-slate-800 bg-slate-950">
                                                    <div className="flex items-center justify-between border-b border-slate-800 px-3 py-2">
                                                        <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-300">
                                                            <Terminal className="size-3.5 text-emerald-400" />
                                                            Contoh Response
                                                        </span>
                                                        <span className="rounded bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-300">
                                                            {
                                                                endpoint.responseStatus
                                                            }
                                                        </span>
                                                    </div>
                                                    <pre className="max-h-72 flex-1 overflow-auto p-3.5 font-mono text-xs leading-relaxed text-slate-200">
                                                        <code>
                                                            {
                                                                endpoint.responseExample
                                                            }
                                                        </code>
                                                    </pre>
                                                </div>
                                            </div>

                                            {/* Live Try-It Box for GET list endpoint */}
                                            {endpoint.tryable && (
                                                <div className="rounded-lg border border-border bg-muted/30 p-4">
                                                    <p className="text-xs font-semibold text-foreground">
                                                        Uji Langsung (Try It)
                                                    </p>
                                                    <p className="mt-0.5 text-xs text-muted-foreground">
                                                        {endpoint.auth ===
                                                        'Public'
                                                            ? 'Endpoint publik — langsung klik Kirim Request tanpa perlu token.'
                                                            : 'Masukkan Integration API Token Anda untuk menguji endpoint ini langsung dari browser.'}
                                                    </p>
                                                    <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                                                        {endpoint.auth !==
                                                            'Public' && (
                                                            <Input
                                                                type="password"
                                                                value={tryToken}
                                                                onChange={(e) =>
                                                                    setTryToken(
                                                                        e.target
                                                                            .value,
                                                                    )
                                                                }
                                                                placeholder="rtrw_xxxxxxxxxxxxxxxxxxxx"
                                                                className="h-9 flex-1 font-mono text-xs"
                                                            />
                                                        )}
                                                        <Button
                                                            type="button"
                                                            size="sm"
                                                            className="h-9 shrink-0 rounded-lg"
                                                            disabled={
                                                                tryLoading ===
                                                                endpoint.id
                                                            }
                                                            onClick={() =>
                                                                void handleTryEndpoint(
                                                                    endpoint,
                                                                )
                                                            }
                                                        >
                                                            {tryLoading ===
                                                            endpoint.id ? (
                                                                <Loader2 className="size-3.5 animate-spin" />
                                                            ) : (
                                                                <Play className="size-3.5" />
                                                            )}
                                                            Kirim Request
                                                        </Button>
                                                    </div>

                                                    {tryResult && (
                                                        <div className="mt-3 overflow-hidden rounded-lg border border-slate-800 bg-slate-950">
                                                            <div className="flex items-center justify-between border-b border-slate-800 px-3 py-1.5 text-[11px]">
                                                                <span className="text-slate-400">
                                                                    Live Response
                                                                </span>
                                                                <span
                                                                    className={cn(
                                                                        'font-mono font-semibold',
                                                                        tryResult.status >=
                                                                            200 &&
                                                                            tryResult.status <
                                                                                300
                                                                            ? 'text-emerald-400'
                                                                            : 'text-rose-400',
                                                                    )}
                                                                >
                                                                    HTTP{' '}
                                                                    {
                                                                        tryResult.status
                                                                    }
                                                                </span>
                                                            </div>
                                                            <pre className="max-h-60 overflow-auto p-3 font-mono text-xs text-slate-200">
                                                                <code>
                                                                    {
                                                                        tryResult.body
                                                                    }
                                                                </code>
                                                            </pre>
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    </section>
                                );
                            })}
                        </div>

                        {/* Error Codes Section */}
                        <section
                            id="error-codes"
                            className="scroll-mt-24 rounded-xl border border-border bg-card p-6 shadow-xs"
                        >
                            <h2 className="text-lg font-bold text-foreground">
                                Kode Status HTTP &amp; Penanganan Error
                            </h2>
                            <div className="mt-4 overflow-x-auto rounded-lg border border-border">
                                <table className="w-full text-left text-xs">
                                    <thead className="border-b border-border bg-muted/40 text-muted-foreground">
                                        <tr>
                                            <th className="px-3.5 py-2.5 font-semibold">
                                                Status
                                            </th>
                                            <th className="px-3.5 py-2.5 font-semibold">
                                                Arti
                                            </th>
                                            <th className="px-3.5 py-2.5 font-semibold">
                                                Penyebab Umum
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border text-muted-foreground">
                                        <tr>
                                            <td className="px-3.5 py-2.5 font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                                                200 / 201
                                            </td>
                                            <td className="px-3.5 py-2.5 font-medium text-foreground">
                                                Success / Created
                                            </td>
                                            <td className="px-3.5 py-2.5">
                                                Request berhasil diproses.
                                            </td>
                                        </tr>
                                        <tr>
                                            <td className="px-3.5 py-2.5 font-mono font-semibold text-amber-600 dark:text-amber-400">
                                                401
                                            </td>
                                            <td className="px-3.5 py-2.5 font-medium text-foreground">
                                                Unauthorized
                                            </td>
                                            <td className="px-3.5 py-2.5">
                                                Token Bearer /{' '}
                                                <code>X-Studio-Token</code>{' '}
                                                kosong atau tidak cocok.
                                            </td>
                                        </tr>
                                        <tr>
                                            <td className="px-3.5 py-2.5 font-mono font-semibold text-amber-600 dark:text-amber-400">
                                                404
                                            </td>
                                            <td className="px-3.5 py-2.5 font-medium text-foreground">
                                                Not Found
                                            </td>
                                            <td className="px-3.5 py-2.5">
                                                ID <code>igPost</code> tidak
                                                ditemukan di database.
                                            </td>
                                        </tr>
                                        <tr>
                                            <td className="px-3.5 py-2.5 font-mono font-semibold text-rose-600 dark:text-rose-400">
                                                422
                                            </td>
                                            <td className="px-3.5 py-2.5 font-medium text-foreground">
                                                Unprocessable Entity
                                            </td>
                                            <td className="px-3.5 py-2.5">
                                                Validasi payload gagal (cek
                                                properti <code>errors</code>{' '}
                                                pada JSON response).
                                            </td>
                                        </tr>
                                        <tr>
                                            <td className="px-3.5 py-2.5 font-mono font-semibold text-rose-600 dark:text-rose-400">
                                                429
                                            </td>
                                            <td className="px-3.5 py-2.5 font-medium text-foreground">
                                                Too Many Requests
                                            </td>
                                            <td className="px-3.5 py-2.5">
                                                Melebihi batas 60 request per
                                                menit.
                                            </td>
                                        </tr>
                                        <tr>
                                            <td className="px-3.5 py-2.5 font-mono font-semibold text-rose-600 dark:text-rose-400">
                                                503
                                            </td>
                                            <td className="px-3.5 py-2.5 font-medium text-foreground">
                                                Service Unavailable
                                            </td>
                                            <td className="px-3.5 py-2.5">
                                                Integration API token belum
                                                diatur di Studio Settings.
                                            </td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                        </section>
                    </main>
                </div>
            </div>
        </>
    );
}
