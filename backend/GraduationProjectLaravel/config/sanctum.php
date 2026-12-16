<?php

use Laravel\Sanctum\Sanctum;

return [

    /*
    |--------------------------------------------------------------------------
    | Stateful Domains
    |--------------------------------------------------------------------------
    |
    | Requests from the following domains / hosts will receive stateful API
    | authentication cookies. Typically, these should include your local
    | and production domains which access your API via a frontend SPA.
    |
    */

    // The hosts the browser is allowed to call the API from as a first-party
    // client. A request whose Origin or Referer is on this list gets a session
    // and the CSRF check; anything else is answered as an anonymous API caller.
    //
    // SANCTUM_STATEFUL_DOMAINS adds to the list instead of replacing it, which
    // is where this differs from the framework's default. Replacing is a silent
    // trap: a server that names only its own host stops the development page
    // from signing in, an empty value stops every client, and the symptom is a
    // 401 with nothing in it to say why. Host[:port], no scheme:
    //   SANCTUM_STATEFUL_DOMAINS=app.example.com,api.example.com
    'stateful' => array_values(array_unique(array_filter(array_merge(
        array_map('trim', explode(',', (string) env('SANCTUM_STATEFUL_DOMAINS', ''))),
        [
            'localhost',
            'localhost:3000',
            '127.0.0.1',
            '127.0.0.1:8000',
            '::1',
            Sanctum::currentApplicationUrlWithPort(),
        ]
    )))),

    /*
    |--------------------------------------------------------------------------
    | Sanctum Guards
    |--------------------------------------------------------------------------
    |
    | This array contains the authentication guards that will be checked when
    | Sanctum is trying to authenticate a request. If none of these guards
    | are able to authenticate the request, Sanctum will use the bearer
    | token that's present on an incoming request for authentication.
    |
    */

    // Which session guard holds the signed-in doctor. The framework's default
    // is 'web', and this app's web guard reads the users table; the doctors who
    // sign in to the dashboard are rows of the doctors table, so the guard
    // here is the one defined for them in config/auth.php.
    'guard' => ['doctor'],

    /*
    |--------------------------------------------------------------------------
    | Expiration Minutes
    |--------------------------------------------------------------------------
    |
    | This value controls the number of minutes until an issued token will be
    | considered expired. If this value is null, personal access tokens do
    | not expire. This won't tweak the lifetime of first-party sessions.
    |
    */

    // A day, and a setting rather than a constant. The framework's default is
    // null, which made every token a password that never had to change: this
    // API hands one out to every doctor who signs in, and signing out on one
    // machine only drops that machine's token. SANCTUM_EXPIRATION is in
    // minutes; `null` goes back to tokens that never expire.
    'expiration' => env('SANCTUM_EXPIRATION', 1440),

    /*
    |--------------------------------------------------------------------------
    | Sanctum Middleware
    |--------------------------------------------------------------------------
    |
    | When authenticating your first-party SPA with Sanctum you may need to
    | customize some of the middleware Sanctum uses while processing the
    | request. You may change the middleware listed below as required.
    |
    */

    'middleware' => [
        'verify_csrf_token' => App\Http\Middleware\VerifyCsrfToken::class,
        'encrypt_cookies' => App\Http\Middleware\EncryptCookies::class,
    ],

];
