<?php

namespace App\Http\Middleware;

use Illuminate\Auth\Middleware\Authenticate as Middleware;

class Authenticate extends Middleware
{
    /**
     * Get the path the user should be redirected to when they are not authenticated.
     *
     * @param  \Illuminate\Http\Request  $request
     * @return string|null
     */
    protected function redirectTo($request)
    {
        // This backend has no login page of its own: the React app is the only
        // client and it signs in through POST /api/login. A browser that opens a
        // protected route without a token used to be redirected to a "login"
        // route that does not exist, which turned a 401 into a 500 with a stack
        // trace on it. It now gets the same 401 the app gets.
        abort(response()->json([
            'status' => 401,
            'message' => 'Unauthenticated.',
        ], 401));
    }
}
