<?php

namespace App\Enums;

enum UserDivision: string
{
    case GameDev = 'game_dev';
    case WebDev = 'web_dev';
    case Art2D = '2d_art';
    case Marketing = 'marketing';

    public function label(): string
    {
        return match ($this) {
            self::GameDev => 'Game Dev',
            self::WebDev => 'Web Dev',
            self::Art2D => '2D Art',
            self::Marketing => 'Marketing',
        };
    }
}
