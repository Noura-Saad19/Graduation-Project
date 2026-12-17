<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Foundation\Http\Events\RequestHandled;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Event;

/**
 * Only answer an origin that is actually allowed.
 *
 * config/cors.php names the origins a browser may call this API from, and the
 * CORS middleware answers a request from any of them with the origin that
 * asked. With exactly one origin configured it does something else: it answers
 * every request with that one origin, whether or not it is the one that asked
 * (asm89/stack-cors, configureAllowedOrigin, the single-origin branch sets the
 * header unconditionally). A deployment that names one FRONTEND_URL therefore
 * hands a foreign page a header naming the allowed origin.
 *
 * A browser ignores a header that does not name its own origin, so this was
 * noise rather than a hole, but it is a header the app should not send. This
 * removes it when the request's Origin is not one the configuration allows, and
 * leaves the answer alone when it is.
 */
class AnswerOnlyAllowedOrigins
{
    public function handle(Request $request, Closure $next)
    {
        $this->listenForTheFallback();

        $response = $next($request);

        return $this->strip($request, $response);
    }

    /**
     * The CORS package also adds its headers on the RequestHandled event, as a
     * fallback for responses that never reach its middleware, and that event
     * fires after the stack has unwound. Registering here puts this listener
     * after the package's own, so the same rule applies to that path.
     */
    private function listenForTheFallback(): void
    {
        if (app()->bound('answer-only-allowed-origins')) {
            return;
        }

        app()->instance('answer-only-allowed-origins', true);

        Event::listen(RequestHandled::class, function (RequestHandled $event) {
            $this->strip($event->request, $event->response);
        });
    }

    private function strip(Request $request, $response)
    {
        if (! $response->headers->has('Access-Control-Allow-Origin')) {
            return $response;
        }

        $origin = $request->headers->get('Origin');

        // No Origin header is not a cross-origin request: there is nothing to
        // answer, and with one configured origin the CORS middleware answers
        // anyway.
        if ($origin !== null && $this->allows($origin)) {
            return $response;
        }

        $response->headers->remove('Access-Control-Allow-Origin');
        $response->headers->remove('Access-Control-Allow-Credentials');
        $response->headers->remove('Access-Control-Expose-Headers');

        return $response;
    }

    /** Whether the configured CORS rules name this origin. */
    private function allows(string $origin): bool
    {
        $origin = rtrim(trim($origin), '/');
        $allowed = (array) config('cors.allowed_origins', []);

        if (in_array('*', $allowed, true)) {
            return true;
        }

        foreach ($allowed as $candidate) {
            if (rtrim(trim((string) $candidate), '/') === $origin) {
                return true;
            }
        }

        foreach ((array) config('cors.allowed_origins_patterns', []) as $pattern) {
            if (preg_match($pattern, $origin) === 1) {
                return true;
            }
        }

        return false;
    }
}
