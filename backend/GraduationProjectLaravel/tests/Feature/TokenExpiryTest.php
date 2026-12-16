<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

/**
 * A token lasts as long as SANCTUM_EXPIRATION says, and then it stops working.
 *
 * The framework's own default is a token that never expires. This API hands one
 * to every doctor who signs in and the front end keeps it in localStorage, so a
 * token that outlives its sign-in is a password the holder cannot be made to
 * change. Signing out only drops the token on the machine that signed out.
 */
class TokenExpiryTest extends TestCase
{
    use RefreshDatabase;

    private const EMAIL = 'doctor@graduation.test';

    private const PASSWORD = 'secret-password';

    /**
     * A bearer token, issued the way a script or an older client still gets
     * one. The SPA signs in with a session cookie and is covered by
     * ApiAuthTest; what is tested here is that a token still has a lifetime.
     */
    private function signIn(): string
    {
        DB::table('doctors')->insert([
            'DrID' => 120,
            'DrName' => 'Doctor Test',
            'email' => self::EMAIL,
            'password' => Hash::make(self::PASSWORD),
        ]);

        $doctor = \App\Models\Doctor::where('email', self::EMAIL)->firstOrFail();

        return $doctor->createToken('script')->plainTextToken;
    }

    private function as(string $token)
    {
        return $this->withHeader('Authorization', 'Bearer '.$token);
    }

    public function test_tokens_are_given_a_lifetime(): void
    {
        $this->assertNotNull(config('sanctum.expiration'), 'tokens were left without a lifetime');
        $this->assertGreaterThan(0, (int) config('sanctum.expiration'));
    }

    public function test_a_fresh_token_opens_the_reports(): void
    {
        $token = $this->signIn();

        $this->as($token)->getJson('/api/Reports/getAllCourses')->assertOk();
    }

    public function test_a_token_past_its_lifetime_is_refused(): void
    {
        $token = $this->signIn();

        $minutes = (int) config('sanctum.expiration');

        DB::table('personal_access_tokens')->update([
            'created_at' => now()->subMinutes($minutes + 1),
        ]);

        // the guard keeps the user it resolved for the life of this test process,
        // so it is cleared here to ask the question a new request would ask
        $this->app['auth']->forgetGuards();

        $this->as($token)->getJson('/api/Reports/getAllCourses')->assertStatus(401);
    }

    public function test_a_token_inside_its_lifetime_still_works(): void
    {
        $token = $this->signIn();

        $minutes = (int) config('sanctum.expiration');

        DB::table('personal_access_tokens')->update([
            'created_at' => now()->subMinutes($minutes - 1),
        ]);

        $this->app['auth']->forgetGuards();

        $this->as($token)->getJson('/api/Reports/getAllCourses')->assertOk();
    }
}
