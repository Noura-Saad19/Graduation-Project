<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

/*
|--------------------------------------------------------------------------
| Console Routes
|--------------------------------------------------------------------------
|
| This file is where you may define all of your Closure based console
| commands. Each Closure is bound to a command instance allowing a
| simple approach to interacting with each command's IO methods.
|
*/

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

/*
|--------------------------------------------------------------------------
| The demo's own housekeeping
|--------------------------------------------------------------------------
|
| The warehouse is imported, not seeded, so the demo is kept presentable by
| removing what visitors add rather than by seeding it again. Every twenty
| minutes is short enough that a visitor rarely meets the mess somebody else
| left, and long enough that a visitor's own session survives a visit.
|
| Registered only when DEMO_MODE is on, so a real installation never cleans
| itself.
|
*/
if (config('demo.enabled')) {
    Schedule::command('demo:clean')->everyTwentyMinutes()->withoutOverlapping();
}
