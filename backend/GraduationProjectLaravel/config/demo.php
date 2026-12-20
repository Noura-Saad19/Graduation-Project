<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Demo mode
    |--------------------------------------------------------------------------
    |
    | A demo installation is open to strangers, and the warehouse data it shows
    | is imported rather than seeded, so there is no seeder to run again: what
    | keeps it presentable is a copy of the rows it shipped with and a cleanup
    | that removes everything a visitor added on top of them.
    |
    | Off unless DEMO_MODE is set, so a normal installation behaves exactly as
    | it did before this flag existed and nothing cleans itself on a schedule.
    |
    */

    'enabled' => filter_var(env('DEMO_MODE', false), FILTER_VALIDATE_BOOLEAN),

];
