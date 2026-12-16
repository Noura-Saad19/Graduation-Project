<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class VerifyDoctorPasswordSession
{
    public function handle(Request $request, Closure $next)
    {
        $guard = Auth::guard('doctor');

        if ($request->hasSession() && $request->session()->has($guard->getName())
            && ! hash_equals($request->user()->passwordSessionVersion(), (string) $request->session()->get('doctor_password_version'))) {
            $guard->logoutCurrentDevice();
            $request->session()->invalidate();
            $request->session()->regenerateToken();

            return response()->json(['message' => 'Unauthenticated.'], 401);
        }

        return $next($request);
    }
}
