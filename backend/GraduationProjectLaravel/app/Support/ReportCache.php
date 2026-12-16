<?php

namespace App\Support;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Str;

final class ReportCache
{
    public const TTL_SECONDS = 600;

    private const GENERATION_KEY = 'reports:generation';

    public static function remember(string $key, callable $compute)
    {
        $generation = Cache::rememberForever(self::GENERATION_KEY, fn () => (string) Str::uuid());

        return Cache::remember('reports:'.$generation.':'.$key, self::TTL_SECONDS, $compute);
    }

    /** Switch generations so older report entries are no longer read. */
    public static function flush(): void
    {
        Cache::forever(self::GENERATION_KEY, (string) Str::uuid());
    }
}
