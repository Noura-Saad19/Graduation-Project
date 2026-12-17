<?php

namespace Tests\Feature;

use App\Models\Doctor;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

/**
 * Only the origin that is allowed gets an answer naming it.
 *
 * With one FRONTEND_URL configured, the CORS middleware answered every request
 * with that origin in Access-Control-Allow-Origin, so a page we do not run was
 * handed a header naming the page we do. The middleware added for this removes
 * it, and these tests hold both sides: a foreign origin gets no header at all,
 * and the allowed origin still gets its own.
 */
class AllowedOriginOnlyTest extends TestCase
{
    use RefreshDatabase;

    private const PASSWORD = 'secret-password';

    protected function setUp(): void
    {
        parent::setUp();

        // One origin, the way a deployment names its own. This is the shape that
        // used to answer everyone.
        config(['cors.allowed_origins' => ['https://fpaus.example.test']]);
    }

    private function makeDoctor(): void
    {
        Doctor::forceCreate([
            'id' => 42,
            'name' => 'A Doctor',
            'email' => 'doctor@example.test',
            'password' => Hash::make(self::PASSWORD),
        ]);
    }

    public function test_a_foreign_origin_is_not_told_which_origin_is_allowed(): void
    {
        $this->makeDoctor();

        $response = $this->withHeader('Origin', 'https://not-our-front-end.example')
            ->postJson('/api/login', ['email' => 'doctor@example.test', 'password' => self::PASSWORD]);

        $this->assertNull($response->headers->get('Access-Control-Allow-Origin'));
        $this->assertNull($response->headers->get('Access-Control-Allow-Credentials'));
    }

    public function test_the_allowed_origin_is_still_answered(): void
    {
        $this->makeDoctor();

        $response = $this->withHeader('Origin', 'https://fpaus.example.test')
            ->postJson('/api/login', ['email' => 'doctor@example.test', 'password' => self::PASSWORD])
            ->assertOk();

        $this->assertSame('https://fpaus.example.test', $response->headers->get('Access-Control-Allow-Origin'));
    }

    public function test_a_request_with_no_origin_is_left_alone(): void
    {
        $response = $this->getJson('/api/does-not-exist');

        $this->assertNull($response->headers->get('Access-Control-Allow-Origin'));
    }
}
