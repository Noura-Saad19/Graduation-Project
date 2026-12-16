<?php

namespace Tests\Feature;

use App\Jobs\WarmReportCache;
use App\Models\Doctor;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Bus;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class DoctorPasswordTest extends TestCase
{
    use RefreshDatabase;

    private const CURRENT = '  Current-Example-83  ';
    private const NEW_PASSWORD = 'New-Example-2026';

    private function doctor(string $email, ?string $password = null, string $role = 'doctor'): Doctor
    {
        return Doctor::forceCreate(['email' => $email, 'name' => 'Test doctor', 'role' => $role,
            'password' => $password === null ? null : Hash::make($password)]);
    }

    public function test_a_doctor_changes_only_their_own_password_and_revokes_tokens(): void
    {
        $doctor = $this->doctor('owner@example.test', self::CURRENT);
        $other = $this->doctor('other@example.test', 'Other-Example-2026');
        $doctor->createToken('older device');
        $reset = Password::broker('doctors')->createToken($doctor);
        $this->actingAs($doctor, 'doctor');

        $this->postJson('/api/password', ['current_password' => 'incorrect', 'password' => self::NEW_PASSWORD,
            'password_confirmation' => self::NEW_PASSWORD])->assertStatus(422)->assertJsonValidationErrors('current_password');
        $this->postJson('/api/password', ['email' => $other->email, 'current_password' => self::CURRENT,
            'password' => self::NEW_PASSWORD, 'password_confirmation' => self::NEW_PASSWORD])->assertOk();

        $this->assertTrue(Hash::check(self::NEW_PASSWORD, $doctor->fresh()->password));
        $this->assertTrue(Hash::check('Other-Example-2026', $other->fresh()->password));
        $this->assertSame(0, $doctor->tokens()->count());
        $this->assertFalse(Password::broker('doctors')->tokenExists($doctor, $reset));
    }

    public function test_reset_sets_the_first_password_and_the_link_cannot_be_reused(): void
    {
        Notification::fake();
        $doctor = $this->doctor('first@example.test');
        $this->postJson('/api/login', ['email' => $doctor->email, 'password' => self::CURRENT])->assertStatus(401);
        $this->postJson('/api/forgot-password', ['email' => $doctor->email])->assertStatus(202);

        $notice = Notification::sent($doctor, ResetPassword::class)->sole();
        $this->assertStringContainsString('/reset-password#token=', $notice->toMail($doctor)->actionUrl);
        $this->assertNotSame($notice->token, DB::table('doctor_password_resets')->where('email', $doctor->email)->value('token'));
        $input = ['email' => $doctor->email, 'token' => $notice->token, 'password' => self::NEW_PASSWORD,
            'password_confirmation' => self::NEW_PASSWORD];
        $this->postJson('/api/reset-password', $input)->assertOk();
        $this->postJson('/api/reset-password', $input)->assertStatus(422)->assertJsonValidationErrors('token');
        $this->postJson('/api/login', ['email' => $doctor->email, 'password' => self::NEW_PASSWORD])->assertOk();
    }

    public function test_expired_reset_link_does_not_change_the_password(): void
    {
        $doctor = $this->doctor('inactive@example.test', self::CURRENT);
        $token = Password::broker('doctors')->createToken($doctor);
        $this->travel(31)->minutes();
        $this->postJson('/api/reset-password', ['email' => $doctor->email, 'token' => $token,
            'password' => self::NEW_PASSWORD, 'password_confirmation' => self::NEW_PASSWORD])->assertStatus(422);
        $this->assertTrue(Hash::check(self::CURRENT, $doctor->fresh()->password));
    }

    public function test_demo_and_unknown_reset_requests_answer_alike_and_send_nothing(): void
    {
        Notification::fake();
        $demo = $this->doctor('qa.demo@fci-cu.edu.eg', null, 'qa');
        $unknown = $this->postJson('/api/forgot-password', ['email' => 'unknown@example.test'])->assertStatus(202)->json();
        $this->postJson('/api/forgot-password', ['email' => $demo->email])->assertStatus(202)->assertExactJson($unknown);
        Notification::assertNothingSent();

        $this->actingAs($demo, 'doctor')->postJson('/api/password', [])->assertForbidden();
        $token = Password::broker('doctors')->createToken($demo);
        $this->postJson('/api/reset-password', ['email' => $demo->email, 'token' => $token,
            'password' => self::NEW_PASSWORD, 'password_confirmation' => self::NEW_PASSWORD])->assertStatus(422);
        $this->assertNull($demo->fresh()->password);
    }

    public function test_demo_shortcut_is_off_unless_the_deployment_turns_it_on(): void
    {
        config(['auth.local_demo_login' => false]);
        $this->doctor('qa.demo@fci-cu.edu.eg', null, 'qa');

        $this->postJson('/api/login/demo', ['demo' => 'qa'])->assertNotFound();
        $this->postJson('/api/login/demo', ['demo' => 'doctor'])->assertNotFound();
    }

    public function test_demo_shortcut_opens_only_the_named_demo_accounts(): void
    {
        config(['auth.local_demo_login' => true]);
        $demo = $this->doctor('qa.demo@fci-cu.edu.eg', null, 'qa');
        $doctor = $this->doctor('first.doctor@fci-cu.edu.eg', null, 'doctor');

        // A role the config does not name is refused before any account is read.
        $this->postJson('/api/login/demo', ['demo' => 'admin'])->assertStatus(422);

        $this->postJson('/api/login/demo', ['demo' => 'qa'])->assertOk()->assertJsonPath('user.id', $demo->id);
        $this->assertAuthenticatedAs($demo, 'doctor');

        $this->postJson('/api/login/demo', ['demo' => 'doctor'])->assertOk()->assertJsonPath('user.id', $doctor->id);
        $this->assertAuthenticatedAs($doctor, 'doctor');
    }

    public function test_import_keeps_individual_hashes_by_email_and_ignores_credentials_from_files(): void
    {
        Bus::fake();
        $doctor = $this->doctor('imported@example.test', self::CURRENT);
        $path = tempnam(sys_get_temp_dir(), 'gp-warehouse');
        $handle = gzopen($path, 'wb');
        gzwrite($handle, json_encode(['t' => 'doctors', 'r' => [
            'id' => $doctor->id, 'email' => $doctor->email, 'password' => 'unused', 'old' => 'unused',
        ]])."\n");
        gzwrite($handle, json_encode(['t' => 'doctors', 'r' => [
            'id' => 100, 'email' => 'new@example.test', 'password' => 'unused', 'old' => 'unused',
        ]])."\n");
        gzclose($handle);
        try {
            $this->artisan('warehouse:import', ['--fresh' => true, '--path' => $path])->assertExitCode(0);
        } finally {
            unlink($path);
        }

        $this->assertSame($doctor->password, $doctor->fresh()->password);
        $this->assertFalse(Schema::hasColumn('doctors', 'old'));
        $this->assertNull(Doctor::findOrFail(100)->password);
        Bus::assertDispatched(WarmReportCache::class);
    }
}
