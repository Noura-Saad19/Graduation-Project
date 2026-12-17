<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

/**
 * A page may read the API's answers only if it comes from a front end we run.
 *
 * allowed_origins was '*', which let any page on the internet read every report
 * with the reader's own token. These tests hold the list that replaced it: the
 * front ends named in FRONTEND_URL are answered, and nothing else is.
 */
class CorsTest extends TestCase
{
    use RefreshDatabase;

    private const EMAIL = 'doctor@graduation.test';

    private const PASSWORD = 'secret-password';

    private function makeDoctor(): void
    {
        DB::table('doctors')->insert([
            'id' => 120,
            'name' => 'Doctor Test',
            'email' => self::EMAIL,
            'password' => Hash::make(self::PASSWORD),
        ]);
    }

    private function credentials(): array
    {
        return ['email' => self::EMAIL, 'password' => self::PASSWORD];
    }

    public function test_a_listed_front_end_is_given_the_answer(): void
    {
        // Named here rather than assumed: with FRONTEND_URL set, as a deployment
        // sets it, localhost:3000 is not on the list, and this test used to pass
        // only because the developer's machine had no FRONTEND_URL at all.
        config(['cors.allowed_origins' => ['http://localhost:3000']]);
        $this->makeDoctor();

        $response = $this->withHeader('Origin', 'http://localhost:3000')
            ->postJson('/api/login', $this->credentials())
            ->assertOk();

        $this->assertSame(
            'http://localhost:3000',
            $response->headers->get('Access-Control-Allow-Origin')
        );
    }

    public function test_the_demo_build_is_still_answered(): void
    {
        // The demo build's own address is not in FRONTEND_URL by default any
        // more: an origin has to be named to be answered, and a deployment
        // names its own. This one is named here the way a deployment would.
        config(['cors.allowed_origins' => ['https://project-demo.alwaysdata.net']]);
        $this->makeDoctor();

        $response = $this->withHeader('Origin', 'https://project-demo.alwaysdata.net')
            ->postJson('/api/login', $this->credentials())
            ->assertOk();

        $this->assertSame(
            'https://project-demo.alwaysdata.net',
            $response->headers->get('Access-Control-Allow-Origin')
        );
    }

    public function test_a_page_we_do_not_run_is_not_given_the_answer(): void
    {
        $this->makeDoctor();

        $response = $this->withHeader('Origin', 'https://not-our-front-end.example')
            ->postJson('/api/login', $this->credentials());

        $this->assertNull($response->headers->get('Access-Control-Allow-Origin'));
    }

    public function test_the_preflight_names_the_methods_and_headers_we_use(): void
    {
        $response = $this->call('OPTIONS', '/api/Reports/getAllCourses', [], [], [], [
            'HTTP_ORIGIN' => 'http://localhost:3000',
            'HTTP_ACCESS_CONTROL_REQUEST_METHOD' => 'POST',
            'HTTP_ACCESS_CONTROL_REQUEST_HEADERS' => 'authorization,content-type',
        ]);

        $response->assertStatus(204);

        $this->assertSame(
            'GET, POST, OPTIONS',
            $response->headers->get('Access-Control-Allow-Methods')
        );

        $allowedHeaders = strtolower((string) $response->headers->get('Access-Control-Allow-Headers'));

        $this->assertStringContainsString('authorization', $allowedHeaders);
        $this->assertStringContainsString('content-type', $allowedHeaders);
        $this->assertStringNotContainsString('*', $allowedHeaders);
    }
}
