<?php

/*
| The addresses a page may call this API from.
|
| The front end is a static build served from wherever it was uploaded, so its
| address is not the API's address and has to be named here. It comes from
| FRONTEND_URL, a comma-separated list; with nothing set, the list is the
| development server and the demo build, which is what worked before this
| setting existed.
|
| Origins are compared exactly, so a trailing slash would never match - it is
| taken off here rather than left for a deployment to get wrong.
*/
$frontendUrls = trim((string) env('FRONTEND_URL'));

if ($frontendUrls === '') {
    $frontendUrls = 'http://localhost:3000,http://127.0.0.1:3000,https://project-demo.alwaysdata.net,http://project-demo.alwaysdata.net';
}

return [

    /*
    |--------------------------------------------------------------------------
    | Cross-Origin Resource Sharing (CORS) Configuration
    |--------------------------------------------------------------------------
    |
    | Here you may configure your settings for cross-origin resource sharing
    | or "CORS". This determines what cross-origin operations may execute
    | in web browsers. You are free to adjust these settings as needed.
    |
    | To learn more: https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS
    |
    */

    'paths' => ['api/*'],

    /*
    | The API reads with GET and writes with POST; OPTIONS is the preflight a
    | browser sends first. Anything else is refused before it is answered.
    */
    'allowed_methods' => ['GET', 'POST', 'OPTIONS'],

    'allowed_origins' => array_values(array_filter(array_map(function ($origin) {
        return rtrim(trim($origin), '/');
    }, explode(',', $frontendUrls)))),

    'allowed_origins_patterns' => [],

    /*
    | The headers the front end sends: the token, and the JSON body. These were
    | '*' before, which let any page ask with any header it liked.
    */
    'allowed_headers' => [
        'Accept',
        'Authorization',
        'Content-Type',
        'Origin',
        'X-CSRF-TOKEN',
        'X-Requested-With',
        'X-XSRF-TOKEN',
    ],

    'exposed_headers' => [],

    'max_age' => 0,

    'supports_credentials' => false,

];
