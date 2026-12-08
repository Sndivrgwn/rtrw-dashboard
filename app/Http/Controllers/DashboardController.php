<?php

namespace App\Http\Controllers;

use App\Enums\IgPostPillar;
use App\Enums\IgPostStatus;
use App\Enums\ProjectStatus;
use App\Enums\ProjectType;
use App\Enums\TaskStatus;
use App\Models\IgPost;
use App\Models\Project;
use App\Models\Task;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(): Response
    {
        $now = now();
        $weekStart = $now->copy()->startOfWeek();
        $weekEnd = $now->copy()->endOfWeek();
        $sixWeeksAgo = $now->copy()->subWeeks(5)->startOfWeek();
        $monthStart = $now->copy()->startOfMonth();
        $monthEnd = $now->copy()->endOfMonth();

        // 1) Single query for all IG post metrics (KPIs, 6-week consistency, pillar distribution)
        $igPosts = IgPost::query()
            ->select(['id', 'pillar', 'status', 'scheduled_at', 'published_at', 'created_at'])
            ->get();

        $scheduledThisWeek = 0;
        $needsReview = 0;
        $pillarCounts = [];
        $weekBuckets = [];

        for ($offset = 5; $offset >= 0; $offset--) {
            $start = $now->copy()->subWeeks($offset)->startOfWeek();
            $weekBuckets[$start->toDateString()] = [
                'start' => $start,
                'end' => $start->copy()->endOfWeek(),
                'label' => $offset === 0 ? 'Minggu Ini' : $start->format('d M'),
                'actual' => 0,
                'target' => 3,
            ];
        }

        foreach ($igPosts as $post) {
            if ($post->status === IgPostStatus::Review) {
                $needsReview++;
            }

            if (
                $post->status === IgPostStatus::Scheduled
                && $post->scheduled_at !== null
                && $post->scheduled_at->betweenIncluded($weekStart, $weekEnd)
            ) {
                $scheduledThisWeek++;
            }

            $inCurrentMonth = ($post->scheduled_at !== null && $post->scheduled_at->betweenIncluded($monthStart, $monthEnd))
                || ($post->created_at !== null && $post->created_at->betweenIncluded($monthStart, $monthEnd));

            if ($inCurrentMonth) {
                $pillarKey = $post->pillar->value;
                $pillarCounts[$pillarKey] = ($pillarCounts[$pillarKey] ?? 0) + 1;
            }

            if (in_array($post->status, [IgPostStatus::Scheduled, IgPostStatus::Published], true)) {
                $refDate = $post->published_at ?? $post->scheduled_at;
                if ($refDate !== null && $refDate->greaterThanOrEqualTo($sixWeeksAgo)) {
                    $bucketKey = $refDate->copy()->startOfWeek()->toDateString();
                    if (isset($weekBuckets[$bucketKey])) {
                        $weekBuckets[$bucketKey]['actual']++;
                    }
                }
            }
        }

        $weeklyConsistency = array_values(array_map(
            fn (array $bucket): array => [
                'label' => $bucket['label'],
                'actual' => $bucket['actual'],
                'target' => $bucket['target'],
            ],
            $weekBuckets,
        ));

        $prevWeekCount = $weeklyConsistency[4]['actual'] ?? 0;
        $thisWeekCount = $weeklyConsistency[5]['actual'] ?? 0;
        $trendPercent = $prevWeekCount > 0
            ? (int) round((($thisWeekCount - $prevWeekCount) / $prevWeekCount) * 100)
            : ($thisWeekCount > 0 ? 100 : 0);

        $pillarDistribution = array_map(
            fn (IgPostPillar $pillar): array => [
                'pillar' => $pillar->value,
                'label' => $pillar->label(),
                'count' => (int) ($pillarCounts[$pillar->value] ?? 0),
            ],
            IgPostPillar::cases(),
        );

        // 2) Single grouped query for active projects breakdown
        $activeProjectsByType = Project::query()
            ->where('status', '!=', ProjectStatus::Completed)
            ->selectRaw('type, COUNT(*) as total')
            ->groupBy('type')
            ->pluck('total', 'type');

        $activeGameProjects = (int) ($activeProjectsByType[ProjectType::Game->value] ?? 0);
        $activeWebProjects = (int) ($activeProjectsByType[ProjectType::Website->value] ?? 0);
        $activeProjectsCount = $activeGameProjects + $activeWebProjects;

        // 3) Single query for due-soon open tasks
        $dueSoonTasks = Task::query()
            ->where('status', '!=', TaskStatus::Done)
            ->whereNotNull('due_date')
            ->whereDate('due_date', '<=', $now->copy()->addDays(3)->toDateString())
            ->count();

        // 4) Top 5 Upcoming / Recent Posts
        $upcomingPosts = IgPost::query()
            ->with([
                'copywriter:id,name,email,role,division,avatar_path',
                'designer:id,name,email,role,division,avatar_path',
                'media',
            ])
            ->whereIn('status', [
                IgPostStatus::Scheduled,
                IgPostStatus::Review,
                IgPostStatus::Draft,
            ])
            ->orderByRaw('CASE WHEN scheduled_at IS NULL THEN 1 ELSE 0 END')
            ->orderBy('scheduled_at')
            ->limit(5)
            ->get();

        return Inertia::render('dashboard', [
            'kpis' => [
                'scheduledThisWeek' => $scheduledThisWeek,
                'scheduledTrendPercent' => $trendPercent,
                'scheduledSparkline' => array_column($weeklyConsistency, 'actual'),
                'needsReview' => $needsReview,
                'activeProjects' => $activeProjectsCount,
                'activeGameProjects' => $activeGameProjects,
                'activeWebProjects' => $activeWebProjects,
                'dueSoonTasks' => $dueSoonTasks,
            ],
            'pillarDistribution' => $pillarDistribution,
            'weeklyConsistency' => $weeklyConsistency,
            'upcomingPosts' => $upcomingPosts,
        ]);
    }
}
