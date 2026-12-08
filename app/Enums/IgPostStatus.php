<?php

namespace App\Enums;

enum IgPostStatus: string
{
    case Idea = 'idea';
    case Draft = 'draft';
    case Review = 'review';
    case Scheduled = 'scheduled';
    case Published = 'published';

    public function label(): string
    {
        return match ($this) {
            self::Idea => 'Idea',
            self::Draft => 'Drafting',
            self::Review => 'In Review',
            self::Scheduled => 'Scheduled',
            self::Published => 'Published',
        };
    }
}
