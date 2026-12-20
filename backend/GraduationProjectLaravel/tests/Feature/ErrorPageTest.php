<?php

namespace Tests\Feature;

use Illuminate\Support\Facades\Route;
use RuntimeException;
use Tests\TestCase;

/**
 * The error pages a reader actually sees.
 *
 * A 404 used to come back as Laravel's own screen - a line of text on an empty
 * page, in English whatever the reader's language - and the fallback that keeps
 * deleted build directories out of the app made it the most likely error anyone
 * would meet. These hold the replacement to three things: it says the same
 * words the application says, it speaks the reader's language, and it never
 * shows what went wrong on the inside.
 */
class ErrorPageTest extends TestCase
{
    public function test_a_missing_page_answers_with_the_branded_page(): void
    {
        $response = $this->get('/ui/old-thing');

        $response->assertNotFound();
        $response->assertSee('That page does not exist');
        // The way back goes to the app root, which is the sign-in page for a
        // reader who has no session, so the button says that and not "dashboard".
        $response->assertSee('Go to the sign-in page');
        // The logo is served from the application's own public directory, so
        // the page carries the brand even when the SPA build is the thing that
        // went missing.
        $response->assertSee('img/fpaus-logo.png');
    }

    public function test_the_address_can_ask_for_arabic(): void
    {
        $response = $this->get('/ui/old-thing?lang=ar');

        $response->assertNotFound();
        $response->assertSee('هذه الصفحة غير موجودة');
        $response->assertSee('الانتقال إلى صفحة الدخول');
        $response->assertSee('dir="rtl"', false);
    }

    public function test_the_browser_language_is_enough_on_its_own(): void
    {
        $response = $this->withHeader('Accept-Language', 'ar-EG,ar;q=0.9,en;q=0.8')
            ->get('/ui/old-thing');

        $response->assertSee('هذه الصفحة غير موجودة');
    }

    public function test_the_language_switch_keeps_the_address_that_failed(): void
    {
        $response = $this->get('/ui/old-thing?lang=ar');

        $response->assertSee('lang=en', false);
        $response->assertSee('/ui/old-thing', false);
    }

    public function test_a_fault_shows_the_same_page_and_nothing_from_the_inside(): void
    {
        config(['app.debug' => false]);

        Route::get('/_fault-for-the-error-page-test', function () {
            throw new RuntimeException('the password is hunter2');
        });

        $response = $this->get('/_fault-for-the-error-page-test');

        $response->assertStatus(500);
        $response->assertSee('Something went wrong on our side');
        $response->assertSee('Back to the dashboard');
        $response->assertDontSee('hunter2');
        $response->assertDontSee('RuntimeException');
    }
}
