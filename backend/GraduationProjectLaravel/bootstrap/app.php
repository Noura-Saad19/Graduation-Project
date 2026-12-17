<?php

use App\Http\Middleware\AnswerOnlyAllowedOrigins;
use App\Http\Middleware\Authenticate;
use App\Http\Middleware\EnsureFrontendRequestsAreStateful;
use App\Http\Middleware\RedirectIfAuthenticated;
use App\Http\Middleware\RequireRole;
use Illuminate\Console\Scheduling\Schedule;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;

/*
|--------------------------------------------------------------------------
| Create The Application
|--------------------------------------------------------------------------
|
| Laravel 11 builds the application from here: the routes, the middleware, the
| exception handling and the schedule all come through the calls below instead
| of the three kernel classes the earlier versions carried.
|
*/

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
    )
    ->withMiddleware(function (Middleware $middleware) {
        // Before the CORS middleware in the stack, which means it runs after it on
        // the way out: the header is set by then, and this can take it back when it
        // names an origin other than the one that asked.
        $middleware->prepend(AnswerOnlyAllowedOrigins::class);

        // The SPA calls the API with a session cookie. Sanctum's middleware starts
        // that session and checks the CSRF token for a request from a stateful
        // domain, and leaves a bearer-token caller alone. It has to run before
        // anything that reads the session, so it goes first in the api group.
        $middleware->api(prepend: [EnsureFrontendRequestsAreStateful::class]);

        // Everything else is the framework's own default stack: EncryptCookies,
        // StartSession, ShareErrorsFromSession, VerifyCsrfToken, SubstituteBindings,
        // TrustProxies, HandleCors, TrimStrings and ConvertEmptyStringsToNull all
        // behave the way the empty subclasses this app used to carry did.
        $middleware->alias([
            'auth' => Authenticate::class,
            // role:qa,dean - only the roles named on the route may reach it.
            'role' => RequireRole::class,
            'guest' => RedirectIfAuthenticated::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions) {
        // The app never added anything here: the default rendering is what it used.
    })
    ->withSchedule(function (Schedule $schedule) {
        // An expired token stops working on its own, but its row stays in
        // personal_access_tokens. This removes the rows a day after they expire.
        $schedule->command('sanctum:prune-expired --hours=24')->daily();
    })
    ->create();
