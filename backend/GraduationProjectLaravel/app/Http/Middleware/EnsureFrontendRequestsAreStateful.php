<?php

namespace App\Http\Middleware;

use Laravel\Sanctum\Http\Middleware\EnsureFrontendRequestsAreStateful as SanctumStateful;

/**
 * Sanctum's first-party middleware, with one setting left to the app.
 *
 * Sanctum 2 forces the session cookie to httpOnly and SameSite=Lax on every
 * request it treats as first-party. httpOnly is the whole point of this app's
 * change and is kept. SameSite=Lax is right when the page and the API share a
 * host - localhost:3000 and localhost:8000 do - but a browser will not send a
 * Lax cookie from a page on another site at all, and that deployment needs
 * SESSION_SAME_SITE=none with SESSION_SECURE_COOKIE=true. Forcing Lax here would
 * make that setting silently do nothing, so it is left to config/session.php.
 */
class EnsureFrontendRequestsAreStateful extends SanctumStateful
{
    protected function configureSecureCookieSessions()
    {
        config(['session.http_only' => true]);
    }
}
