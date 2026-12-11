<?php

namespace Database\Seeders;

use App\Enums\IgPostFormat;
use App\Enums\IgPostPillar;
use App\Enums\IgPostStatus;
use App\Enums\PostStatus;
use App\Enums\ProjectStatus;
use App\Enums\ProjectType;
use App\Enums\TaskStatus;
use App\Enums\UserDivision;
use App\Enums\UserRole;
use App\Models\Category;
use App\Models\IgPost;
use App\Models\Post;
use App\Models\Project;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $teamMembers = [
            [
                'name' => 'RTRw Lead',
                'email' => 'admin@rtrwstudio.com',
                'role' => UserRole::Admin,
                'division' => UserDivision::GameDev,
            ],
            [
                'name' => 'Raka Pratama',
                'email' => 'raka@rtrwstudio.com',
                'role' => UserRole::Member,
                'division' => UserDivision::GameDev,
            ],
            [
                'name' => 'Sandi Wijaya',
                'email' => 'sandi@rtrwstudio.com',
                'role' => UserRole::Member,
                'division' => UserDivision::WebDev,
            ],
            [
                'name' => 'Nadia Kusuma',
                'email' => 'nadia@rtrwstudio.com',
                'role' => UserRole::Member,
                'division' => UserDivision::Art2D,
            ],
            [
                'name' => 'Bima Santoso',
                'email' => 'bima@rtrwstudio.com',
                'role' => UserRole::Member,
                'division' => UserDivision::Marketing,
            ],
        ];

        foreach ($teamMembers as $member) {
            User::query()->firstOrCreate(
                ['email' => $member['email']],
                [
                    'name' => $member['name'],
                    'password' => 'password',
                    'role' => $member['role'],
                    'division' => $member['division'],
                    'email_verified_at' => now(),
                ],
            );
        }

        $lead = User::query()->where('email', 'admin@rtrwstudio.com')->first();
        $nadia = User::query()->where('email', 'nadia@rtrwstudio.com')->first();
        $bima = User::query()->where('email', 'bima@rtrwstudio.com')->first();

        if ($lead && IgPost::query()->count() === 0) {
            $samplePosts = [
                [
                    'title' => 'Devlog #12: Sistem Combat 2D di The 7 (Godot 4)',
                    'caption' => "Minggu ini tim RTRw Studio merombak state machine untuk combo attack di The 7.\n\nSwipe untuk lihat breakdown animasi frame-by-frame!",
                    'hashtags' => '#the7game #godot4 #gamedevindonesia #rtrwstudio',
                    'format' => IgPostFormat::Carousel,
                    'pillar' => IgPostPillar::Devlog,
                    'status' => IgPostStatus::Scheduled,
                    'scheduled_at' => now()->addDays(2)->setTime(19, 0),
                    'copywriter_id' => $bima?->id ?? $lead->id,
                    'designer_id' => $nadia?->id ?? $lead->id,
                    'created_by' => $lead->id,
                ],
                [
                    'title' => '5 Prinsip Clean UI untuk Dashboard SaaS Modern',
                    'caption' => "Kenapa whitespace dan hairline border bikin dashboard jauh lebih nyaman dipakai harian?\n\nSimpan carousel ini sebagai referensi desain proyek web berikutnya.",
                    'hashtags' => '#uidesign #webdev #saasdesign #rtrwstudio',
                    'format' => IgPostFormat::Carousel,
                    'pillar' => IgPostPillar::Education,
                    'status' => IgPostStatus::Review,
                    'scheduled_at' => now()->addDays(4)->setTime(18, 30),
                    'copywriter_id' => $bima?->id ?? $lead->id,
                    'designer_id' => $nadia?->id ?? $lead->id,
                    'created_by' => $lead->id,
                ],
                [
                    'title' => 'Showcase Website Klien: Portal Booking Studio Kreatif',
                    'caption' => 'Baru saja meluncurkan portal booking berbasis Laravel + Inertia React dengan performa super cepat.',
                    'hashtags' => '#webportfolio #laravel #reactjs #rtrwstudio',
                    'format' => IgPostFormat::Single,
                    'pillar' => IgPostPillar::Portfolio,
                    'status' => IgPostStatus::Draft,
                    'scheduled_at' => now()->addDays(6)->setTime(19, 0),
                    'copywriter_id' => $bima?->id ?? $lead->id,
                    'designer_id' => $nadia?->id ?? $lead->id,
                    'created_by' => $lead->id,
                ],
                [
                    'title' => 'Behind The Scenes: Sprint Planning 5 Orang di RTRw Studio',
                    'caption' => 'Intip cara tim kecil kami mengatur jadwal devlog, desain aset, dan deadline klien tanpa burnout.',
                    'hashtags' => '#studioculture #indiedev #rtrwstudio',
                    'format' => IgPostFormat::Reels,
                    'pillar' => IgPostPillar::Studio,
                    'status' => IgPostStatus::Idea,
                    'scheduled_at' => now()->addDays(9)->setTime(17, 0),
                    'copywriter_id' => $bima?->id ?? $lead->id,
                    'designer_id' => $nadia?->id ?? $lead->id,
                    'created_by' => $lead->id,
                ],
            ];

            foreach ($samplePosts as $post) {
                IgPost::query()->create($post);
            }
        }

        if (Project::query()->count() === 0) {
            $raka = User::query()->where('email', 'raka@rtrwstudio.com')->first();
            $sandi = User::query()->where('email', 'sandi@rtrwstudio.com')->first();

            $the7 = Project::query()->create([
                'name' => 'The 7 — Godot 4 (2D Action)',
                'type' => ProjectType::Game,
                'status' => ProjectStatus::InProgress,
                'progress' => 65,
                'external_link' => 'https://github.com/rtrw-studio/the-7',
                'deadline' => now()->addDays(28)->toDateString(),
            ]);

            $the7->tasks()->createMany([
                [
                    'title' => 'Polish animasi parry & hitbox Boss Stage 2',
                    'assignee_id' => $raka?->id ?? $lead?->id,
                    'status' => TaskStatus::Doing,
                    'due_date' => now()->addDays(2)->toDateString(),
                ],
                [
                    'title' => 'Finalisasi sprite sheet NPC Merchant',
                    'assignee_id' => $nadia?->id ?? $lead?->id,
                    'status' => TaskStatus::Todo,
                    'due_date' => now()->addDay()->toDateString(),
                ],
                [
                    'title' => 'Setup build export Steam Demo Windows',
                    'assignee_id' => $lead?->id,
                    'status' => TaskStatus::Done,
                    'due_date' => now()->subDays(2)->toDateString(),
                ],
            ]);

            $clientWeb = Project::query()->create([
                'name' => 'Website Klien — Portal Booking Studio',
                'type' => ProjectType::Website,
                'status' => ProjectStatus::Review,
                'progress' => 85,
                'external_link' => 'https://staging.rtrwstudio.com/booking',
                'deadline' => now()->addDays(10)->toDateString(),
            ]);

            $clientWeb->tasks()->createMany([
                [
                    'title' => 'QA responsive checkout flow di mobile Safari',
                    'assignee_id' => $sandi?->id ?? $lead?->id,
                    'status' => TaskStatus::Doing,
                    'due_date' => now()->addDays(2)->toDateString(),
                ],
                [
                    'title' => 'Siapkan copywriting halaman landing & FAQ',
                    'assignee_id' => $bima?->id ?? $lead?->id,
                    'status' => TaskStatus::Done,
                    'due_date' => now()->subDay()->toDateString(),
                ],
            ]);
        }

        $defaultCategories = [
            [
                'name' => 'Devlog',
                'slug' => 'devlog',
                'description' => 'Catatan perkembangan game dan eksperimen teknis tim RTRw Studio.',
            ],
            [
                'name' => 'Engineering',
                'slug' => 'engineering',
                'description' => 'Pembahasan arsitektur web, Laravel, React, dan tooling modern.',
            ],
            [
                'name' => 'Design & UI',
                'slug' => 'design-ui',
                'description' => 'Prinsip desain antarmuka, sistem desain, dan aset visual.',
            ],
            [
                'name' => 'Berita Studio',
                'slug' => 'berita-studio',
                'description' => 'Pengumuman resmi, rilis produk, dan cerita di balik layar RTRw Studio.',
            ],
        ];

        foreach ($defaultCategories as $category) {
            Category::query()->firstOrCreate(
                ['slug' => $category['slug']],
                $category,
            );
        }

        if ($lead && Post::query()->count() === 0) {
            $devlogCategory = Category::query()->where('slug', 'devlog')->first();
            $engineeringCategory = Category::query()->where('slug', 'engineering')->first();
            $studioCategory = Category::query()->where('slug', 'berita-studio')->first();

            $sampleArticles = [
                [
                    'title' => 'Membangun Sistem Combat 2D yang Responsif di Godot 4',
                    'slug' => 'membangun-sistem-combat-2d-yang-responsif-di-godot-4',
                    'excerpt' => 'Bagaimana tim RTRw Studio merancang state machine, input buffering, dan hit-stop agar pertarungan di The 7 terasa tajam.',
                    'content' => '<h2>Kenapa Game Feel Itu Krusial</h2><p>Dalam game action 2D, selisih beberapa frame bisa membedakan kontrol yang terasa kaku dengan kontrol yang memuaskan. Di <strong>The 7</strong>, kami memisahkan logika karakter ke dalam <em>hierarchical state machine</em> yang modular.</p><h3>Tiga Pilar Utama</h3><ul><li><strong>Input Buffering:</strong> Menyimpan input serangan selama 120ms sebelum animasi selesai.</li><li><strong>Hit-Stop &amp; Screen Shake:</strong> Memberikan jeda mikro saat serangan mendarat agar pukulan terasa berbobot.</li><li><strong>Hitbox Berbasis Frame:</strong> Memastikan visual dan area damage selalu sinkron.</li></ul><p>Pada devlog berikutnya, kami akan membagikan breakdown boss fight Stage 2 dan optimasi partikel.</p>',
                    'status' => PostStatus::Published,
                    'tags' => ['godot4', 'gamedev', 'devlog', 'the-7'],
                    'category_id' => $devlogCategory?->id,
                    'author_id' => $lead->id,
                    'meta_title' => 'Membangun Sistem Combat 2D Responsif di Godot 4 | RTRw Studio',
                    'meta_description' => 'Pelajari cara tim RTRw Studio merancang state machine, input buffering, dan hit-stop untuk game action 2D di Godot 4.',
                    'published_at' => now()->subDays(3),
                ],
                [
                    'title' => 'Arsitektur Dashboard Modern dengan Laravel 13, Inertia v3, dan React',
                    'slug' => 'arsitektur-dashboard-modern-laravel-inertia-react',
                    'excerpt' => 'Pengalaman kami menyatukan kecepatan SPA React dengan kesederhanaan routing dan validasi server-side Laravel.',
                    'content' => '<h2>Mengapa Memilih Inertia?</h2><p>Untuk aplikasi operasional internal dan portal klien, membangun API REST terpisah sering menambah kompleksitas yang tidak perlu. Dengan <strong>Inertia.js v3</strong> dan <strong>Laravel Wayfinder</strong>, setiap route Laravel langsung menjadi fungsi TypeScript yang type-safe.</p><h3>Keunggulan Utama</h3><ol><li>Tidak perlu sinkronisasi manual skema API dan state client.</li><li>Validasi Form Request Laravel langsung terhubung ke form React.</li><li>Navigasi super cepat dengan prefetching bawaan.</li></ol><p>Pendekatan ini membantu tim kecil kami mengirim fitur baru jauh lebih cepat tanpa mengorbankan kualitas kode.</p>',
                    'status' => PostStatus::Published,
                    'tags' => ['laravel', 'inertia', 'react', 'webdev'],
                    'category_id' => $engineeringCategory?->id,
                    'author_id' => $lead->id,
                    'meta_title' => 'Arsitektur Dashboard Modern dengan Laravel & Inertia | RTRw Studio',
                    'meta_description' => 'Panduan praktis membangun dashboard SPA yang cepat dan type-safe menggunakan Laravel, Inertia.js, React, dan Wayfinder.',
                    'published_at' => now()->subDay(),
                ],
                [
                    'title' => 'Roadmap Q1 RTRw Studio: Demo The 7 & Portal Blog Resmi',
                    'slug' => 'roadmap-q1-rtrw-studio-demo-the-7-portal-blog',
                    'excerpt' => 'Rencana rilis kuartal pertama kami mencakup demo publik game The 7 dan peluncuran kanal berita studio.',
                    'content' => '<h2>Fokus Kuartal Ini</h2><p>Draf pengumuman resmi mengenai target rilis demo Steam untuk The 7 serta dokumentasi proyek web klien terbaru kami.</p><p>Artikel ini masih dalam tahap penyuntingan sebelum dipublikasikan ke halaman berita utama.</p>',
                    'status' => PostStatus::Draft,
                    'tags' => ['roadmap', 'pengumuman', 'studio'],
                    'category_id' => $studioCategory?->id,
                    'author_id' => $lead->id,
                    'meta_title' => 'Roadmap Q1 RTRw Studio',
                    'meta_description' => 'Rencana rilis kuartal pertama RTRw Studio untuk game The 7 dan proyek klien.',
                    'published_at' => null,
                ],
            ];

            foreach ($sampleArticles as $article) {
                Post::query()->create($article);
            }
        }
    }
}
