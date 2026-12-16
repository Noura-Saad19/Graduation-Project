<?php

namespace Tests\Feature;

use App\Models\Doctor;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Testing\TestResponse;
use Tests\TestCase;

/**
 * The API is student data, and it used to be open: every report and dashboard
 * route answered anyone who asked, and four of them answered twice because
 * routes/web.php repeated them without the /api prefix.
 *
 * These tests hold the door shut: a request without a session is refused before
 * it reaches a controller, signing in opens it, signing out closes it again, and
 * the old web paths are gone rather than quietly open.
 *
 * The credential is the session cookie, not a token. The cookie is httpOnly, so
 * the tests assert what the server did with the session rather than a value the
 * page could have read.
 */
class ApiAuthTest extends TestCase
{
    use RefreshDatabase;

    private const EMAIL = 'doctor@graduation.test';

    private const PASSWORD = 'secret-password';

    /**
     * The SPA's address. Sanctum only treats a request as first-party when its
     * Origin or Referer is one of SANCTUM_STATEFUL_DOMAINS, and this is the one
     * the test client claims to come from.
     */
    private const ORIGIN = 'http://localhost:3000';

    /**
     * One doctor row, written the way the warehouse data arrives: the table
     * has no timestamps, and the id is the database's to assign.
     */
    private function makeDoctor(): Doctor
    {
        DB::table('doctors')->insert([
            'id' => 120,
            'name' => 'Doctor Test',
            'email' => self::EMAIL,
            'password' => Hash::make(self::PASSWORD),
        ]);

        return Doctor::where('email', self::EMAIL)->firstOrFail();
    }

    private function signIn(): TestResponse
    {
        return $this->withHeader('Origin', self::ORIGIN)->postJson('/api/login', [
            'email' => self::EMAIL,
            'password' => self::PASSWORD,
        ]);
    }

    public function test_a_report_route_refuses_a_request_without_a_session(): void
    {
        $this->makeDoctor();

        $this->getJson('/api/Reports/getAllCourses')
            ->assertStatus(401);
    }

    public function test_signing_in_starts_a_session_that_opens_the_report_routes(): void
    {
        $doctor = $this->makeDoctor();

        $login = $this->signIn()->assertOk();

        // No token in the answer: the credential is the httpOnly session
        // cookie, and a page cannot read it.
        $this->assertArrayNotHasKey('token', $login->json());
        $login->assertCookie(config('session.cookie'));

        // The session holds the doctor, and the guarded routes answer.
        $this->assertAuthenticatedAs($doctor, 'doctor');

        $this->actingAs($doctor, 'doctor')
            ->getJson('/api/Reports/getAllCourses')
            ->assertOk();
    }

    public function test_a_wrong_password_starts_no_session(): void
    {
        $this->makeDoctor();

        $response = $this->withHeader('Origin', self::ORIGIN)->postJson('/api/login', [
            'email' => self::EMAIL,
            'password' => 'not-the-password',
        ])->assertStatus(401);

        $this->assertNull($response->json('token'));
        $this->assertGuest('doctor');
        $this->assertSame(0, DB::table('personal_access_tokens')->count());
    }

    public function test_signing_in_does_not_depend_on_the_origin_header(): void
    {
        // A script, or the test client, sends no Origin and no Referer. The
        // sign-in route starts its own session, so this is a sign-in like any
        // other and not a 400: the stateful list decides whether a browser is
        // treated as first-party later, not whether anyone may sign in.
        $this->makeDoctor();

        $this->postJson('/api/login', [
            'email' => self::EMAIL,
            'password' => self::PASSWORD,
        ])->assertOk()->assertCookie(config('session.cookie'));
    }

    public function test_signing_out_ends_the_session(): void
    {
        $doctor = $this->makeDoctor();

        $this->actingAs($doctor, 'doctor')
            ->postJson('/api/logout')
            ->assertOk();

        $this->assertGuest('doctor');

        // A new request would build its own guards; the test process keeps the
        // instances it already made, so they are dropped here.
        $this->app['auth']->forgetGuards();

        // and the guarded routes are shut again
        $this->getJson('/api/Reports/getAllCourses')->assertStatus(401);
    }

    public function test_signing_out_revokes_a_bearer_token_that_arrived_with_it(): void
    {
        $doctor = $this->makeDoctor();
        $token = $doctor->createToken('script')->plainTextToken;

        $this->withHeader('Authorization', 'Bearer '.$token)
            ->postJson('/api/logout')
            ->assertOk();

        $this->assertSame(0, DB::table('personal_access_tokens')->count());
    }

    public function test_the_csrf_cookie_route_answers_with_the_cookie(): void
    {
        $this->get('/sanctum/csrf-cookie')
            ->assertNoContent()
            ->assertCookie('XSRF-TOKEN');
    }

    public function test_a_token_that_was_never_issued_is_refused(): void
    {
        $this->makeDoctor();

        $this->withHeader('Authorization', 'Bearer not-a-real-token')
            ->getJson('/api/Reports/getAllCourses')
            ->assertStatus(401);
    }

    public function test_the_duplicate_web_paths_are_gone(): void
    {
        $this->makeDoctor();

        foreach ([
            '/Reports/QaReport',
            '/Reports/DeanReport',
            '/Dashboard/QADashboard',
            '/Dashboard/doctorPerformance',
        ] as $path) {
            $this->getJson($path)->assertStatus(404);
        }
    }

    public function test_every_report_and_dashboard_route_is_behind_the_session_guard(): void
    {
        $this->makeDoctor();

        $routes = collect(app('router')->getRoutes())
            ->filter(function ($route) {
                return strpos($route->uri(), 'api/Reports/') === 0
                    || strpos($route->uri(), 'api/Dashboard/') === 0;
            });

        $this->assertGreaterThan(20, $routes->count(), 'the report and dashboard routes were not found');

        foreach ($routes as $route) {
            $this->assertContains(
                'auth:sanctum',
                $route->gatherMiddleware(),
                $route->uri().' is not behind the session guard'
            );
        }
    }
}
