<?php

namespace App\Enums;

enum CalendarEventCategory: string
{
    case General = 'general';
    case Meeting = 'meeting';
    case Milestone = 'milestone';
    case Launch = 'launch';

    public function label(): string
    {
        return match ($this) {
            self::General => 'Agenda Umum',
            self::Meeting => 'Meeting',
            self::Milestone => 'Milestone',
            self::Launch => 'Rilis / Launch',
        };
    }
}
