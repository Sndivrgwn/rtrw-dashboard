<?php

namespace App\Enums;

enum ProjectType: string
{
    case Game = 'game';
    case Website = 'website';

    public function label(): string
    {
        return match ($this) {
            self::Game => 'Game Dev',
            self::Website => 'Web Client',
        };
    }
}
