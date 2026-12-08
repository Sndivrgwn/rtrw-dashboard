<?php

namespace App\Enums;

enum IgPostFormat: string
{
    case Single = 'single';
    case Carousel = 'carousel';
    case Reels = 'reels';
    case Story = 'story';

    public function label(): string
    {
        return match ($this) {
            self::Single => 'Single',
            self::Carousel => 'Carousel',
            self::Reels => 'Reels',
            self::Story => 'Story',
        };
    }
}
