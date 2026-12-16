<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

/**
 * Signing in is the one endpoint that guesses a password, and it used to take
 * as many guesses as the caller cared to send - the only limit on it was the
 * sixty-a-minute one the whole API shares, per address.
 *
 * These tests hold the limit that replaced it: five tries a minute for one
 * account from one address, then a 429 that says so.
 */
class LoginThrottleTest extends TestCase
{
    use RefreshDatabase;

    private const EMAIL = 'doctor@graduation.test';

    private const OTHER_EMAIL = 'other@graduation.test';

    private const PASSWORD = 'secret-password';

    private int $nextDoctorId = 120;

    private function makeDoctor(string $email = self::EMAIL): void
    {
        DB::table('doctors')->insert([
            'DrID' => $this->nextDoctorId++,
            'DrName' => 'Doctor Test',
            'email' => $email,
            'password' => Hash::make(self::PASSWORD),
        ]);
    }

    private function guess(string $email = self::EMAIL, string $password = 'not-the-password')
    {
        return $this->postJson('/api/login', [
            'email' => $email,
            'password' => $password,
        ]);
    }

    public function test_five_wrong_guesses_close_the_door_for_a_minute(): void
    {
        $this->makeDoctor();

        for ($attempt = 1; $attempt <= 5; $attempt++) {
            $this->guess()->assertStatus(401);
        }

        // the password that would have worked is refused too: the limit is on
        // the account, not on the guesses
        $this->guess(self::EMAIL, self::PASSWORD)
            ->assertStatus(429)
            ->assertJson(['status' => 429]);

        $this->assertNotNull(
            $this->guess(self::EMAIL, self::PASSWORD)->headers->get('Retry-After'),
            'a refused sign-in should say how long to wait'
        );

        $this->assertSame(0, DB::table('personal_access_tokens')->count());
    }

    public function test_the_limit_is_one_account_and_does_not_lock_out_another(): void
    {
        $this->makeDoctor();
        $this->makeDoctor(self::OTHER_EMAIL);

        for ($attempt = 1; $attempt <= 5; $attempt++) {
            $this->guess()->assertStatus(401);
        }

        $this->guess(self::OTHER_EMAIL, self::PASSWORD)
            ->assertOk()
            ->assertJsonStructure(['status', 'user']);

        // Signing in hands back a session cookie, not a token row.
        $this->assertSame(0, DB::table('personal_access_tokens')->count());
    }

    public function test_a_sign_in_inside_the_limit_still_works(): void
    {
        $this->makeDoctor();

        $this->guess()->assertStatus(401);

        $this->guess(self::EMAIL, self::PASSWORD)
            ->assertOk()
            ->assertJsonStructure(['status', 'user']);
    }
}
