<?php

namespace App\Providers;

use App\Models\Doctor;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     *
     * @return void
     */
    public function register()
    {
        //
    }

    /**
     * Bootstrap any application services.
     *
     * @return void
     */
    public function boot()
    {
        ResetPassword::createUrlUsing(function ($user, string $token): string {
            if (! $user instanceof Doctor) {
                return route('password.reset', ['token' => $token, 'email' => $user->getEmailForPasswordReset()]);
            }

            $base = rtrim(config('app.password_reset_frontend_url'), '/');
            $query = http_build_query(['token' => $token, 'email' => $user->getEmailForPasswordReset()]);

            return $base.'/reset-password#'.$query;
        });
    }
}
