<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

/**
 * Let only the roles named on the route through.
 *
 *     Route::middleware('role:qa,dean')->group(function () { ... });
 *
 * The roles are the ones an account signs in with (see App\Support\Roles).
 * A refusal is a JSON 403 in the same shape as the rest of the API, not a
 * redirect: the caller is a React app holding a token, not a browser session.
 */
class RequireRole
{
    public function handle(Request $request, Closure $next, ...$roles)
    {
        $user = $request->user();

        // auth:sanctum runs before this on every route that uses it, so a missing
        // user means the route was registered outside the guard by mistake.
        // Refusing is the safe answer to that.
        if ($user === null) {
            return response()->json([
                'status' => 401,
                'message' => 'Sign in first.',
            ], 401);
        }

        if (! in_array($user->roleName(), $roles, true)) {
            return response()->json([
                'status' => 403,
                'message' => 'This account does not have access to this page.',
            ], 403);
        }

        return $next($request);
    }
}
