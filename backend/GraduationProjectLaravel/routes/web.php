<?php

use App\Http\Controllers\Users\UserController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    $index = public_path('ui/index.html');

    return is_file($index) ? response()->file($index) : view('welcome');
});

Route::post('/login', [UserController::class, 'login']);

// The mounted SPA needs the shell again when a page is opened or refreshed.
// API misses and missing static assets must still be ordinary 404s.
Route::fallback(function (Request $request) {
    $index = public_path('ui/index.html');
    abort_if($request->expectsJson() || $request->is('api', 'api/*', 'sanctum/*', 'ui', 'ui/*'), 404);
    abort_unless(is_file($index), 404);

    return response()->file($index);
});
