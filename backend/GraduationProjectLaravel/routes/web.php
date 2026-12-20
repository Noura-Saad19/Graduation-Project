<?php

use App\Http\Controllers\Users\UserController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    $index = public_path('ui/index.html');

    return is_file($index) ? response()->file($index) : view('welcome');
});

Route::post('/login', [UserController::class, 'login']);

// The SPA is mounted at the application root - its router basename is the
// application's own URL, not /ui - so a page that is opened or refreshed on a
// client route has to get the shell back. What must not get the shell: API
// misses, the static build under /ui, a build directory that has been removed
// (ui.old-...), and anything a client asks for as JSON. Those stay 404s, so a
// deleted file is not papered over with a page that says everything is fine.
Route::fallback(function (Request $request) {
    $index = public_path('ui/index.html');
    abort_if($request->expectsJson() || $request->is('api', 'api/*', 'sanctum/*', 'ui', 'ui/*', 'ui.*'), 404);
    abort_unless(is_file($index), 404);

    return response()->file($index);
});
