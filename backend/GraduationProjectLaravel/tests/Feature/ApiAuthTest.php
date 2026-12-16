<?php

namespace Tests\Feature;

use App\Models\Doctor;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

/**
 * The API is student data, and it used to be open: every report and dashboard
 * route answered anyone who asked, and four of them answered twice because
 * routes/web.php repeated them without the /api prefix.
 *
 * These tests hold the door shut: a request without a token is refused before
 * it reaches a controller, the token login hands out opens it, logging out
 * closes it again, and the old web paths are gone rather than quietly open.
 */
class ApiAuthTest extends TestCase
{
    use RefreshDatabase;

    private const EMAIL = 'doctor@graduation.test';

    private const PASSWORD = 'secret-password';

    /**
     * One doctor row, written the way the warehouse data arrives: DrID is a
     * double and the table has no timestamps.
     */
    private function makeDoctor(): Doctor
    {
        DB::table('doctors')->insert([
            'DrID' => 120,
            'DrName' => 'Doctor Test',
            'email' => self::EMAIL,
            'password' => Hash::make(self::PASSWORD),
        ]);

        return Doctor::where('email', self::EMAIL)->firstOrFail();
    }

    public function test_a_report_route_refuses_a_request_without_a_token(): void
    {
        $this->makeDoctor();

        $this->getJson('/api/Reports/getAllCourses')
            ->assertStatus(401);
    }

    public function test_login_issues_a_token_that_opens_the_report_routes(): void
    {
        $this->makeDoctor();

        $login = $this->postJson('/api/login', [
            'email' => self::EMAIL,
            'password' => self::PASSWORD,
        ])->assertOk();

        $token = $login->json('token');

        $this->assertIsString($token);
        $this->assertNotSame('', $token);

        $this->withHeader('Authorization', 'Bearer '.$token)
            ->getJson('/api/Reports/getAllCourses')
            ->assertOk();
    }

    public function test_a_wrong_password_issues_no_token(): void
    {
        $this->makeDoctor();

        $response = $this->postJson('/api/login', [
            'email' => self::EMAIL,
            'password' => 'not-the-password',
        ])->assertStatus(401);

        $this->assertNull($response->json('token'));
        $this->assertSame(0, DB::table('personal_access_tokens')->count());
    }

    public function test_logging_out_stops_the_token_working(): void
    {
        $this->makeDoctor();

        $token = $this->postJson('/api/login', [
            'email' => self::EMAIL,
            'password' => self::PASSWORD,
        ])->json('token');

        $this->withHeader('Authorization', 'Bearer '.$token)
            ->postJson('/api/logout')
            ->assertOk();

        // the token row is gone, so the credential is revoked
        $this->assertSame(0, DB::table('personal_access_tokens')->count());

        // the guard keeps the user it resolved for the life of this test
        // process, so it is cleared here to ask the question a new request
        // would ask
        $this->app['auth']->forgetGuards();

        $this->withHeader('Authorization', 'Bearer '.$token)
            ->getJson('/api/Reports/getAllCourses')
            ->assertStatus(401);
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

    public function test_every_report_and_dashboard_route_is_behind_the_token(): void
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
                $route->uri().' is not behind the token guard'
            );
        }
    }
}
