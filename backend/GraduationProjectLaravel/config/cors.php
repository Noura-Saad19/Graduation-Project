<?php

// The origins the browser is allowed to call the API from with a cookie.
//
// A wildcard cannot be used here: the browser refuses credentials from '*', and
// echoing any origin back would let every site read this API with the visitor's
// session. FRONTEND_URL is the SPA's address, or a comma-separated list of
// them. With it unset the app's own address (APP_URL) and the development
// server are allowed, which covers a deployment that serves the built front end
// from the same host as the API.
$frontendUrl = trim((string) env('FRONTEND_URL', ''));

if ($frontendUrl === '') {
    $frontendUrl = rtrim((string) env('APP_URL', ''), '/').',http://localhost:3000';
}

return [

    /*
    |--------------------------------------------------------------------------
    | Cross-Origin Resource Sharing (CORS) Configuration
    |--------------------------------------------------------------------------
    |
    | Here you may configure your settings for cross-origin resource sharing
    | or "CORS". This determines what cross-origin operations may execute
    | in web browsers. You are free to adjust your settings as needed.
    |
    | To learn more: https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS
    |
    */

    // sanctum/csrf-cookie is here too: the SPA reads that answer's cookie
    // before it posts anything, and a cross-origin GET for it needs the same
    // allowance as the API itself.
    'paths' => ['api/*', 'sanctum/csrf-cookie'],

    /*
    | The API reads with GET and writes with POST; OPTIONS is the preflight a
    | browser sends first. Anything else is refused before it is answered.
    */
    'allowed_methods' => ['GET', 'POST', 'OPTIONS'],

    'allowed_origins' => array_values(array_unique(array_filter(array_map(
        function ($origin) {
            return rtrim(trim($origin), '/');
        },
        explode(',', $frontendUrl)
    )))),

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

    // The browser only sends the session cookie when this is true, and the
    // server only accepts the cookie when it is true on both sides.
    'supports_credentials' => true,

];
