<?php

namespace Database\Seeders;

use App\Enums\IgPostFormat;
use App\Enums\IgPostPillar;
use App\Enums\IgPostStatus;
use App\Enums\ProjectStatus;
use App\Enums\ProjectType;
use App\Enums\TaskStatus;
use App\Enums\UserDivision;
use App\Enums\UserRole;
use App\Models\IgPost;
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
    }
}
