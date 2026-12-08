<?php

namespace App\Enums;

enum IgPostPillar: string
{
    case Devlog = 'devlog';
    case Portfolio = 'portfolio';
    case Education = 'education';
    case Studio = 'studio';

    public function label(): string
    {
        return match ($this) {
            self::Devlog => 'Game Devlog',
            self::Portfolio => 'Web Portfolio',
            self::Education => 'Edukasi / Carousel',
            self::Studio => 'Studio Culture',
        };
    }
}
