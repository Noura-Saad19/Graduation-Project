<?php

namespace Tests\Feature;

use Illuminate\Support\Facades\Route;
use RuntimeException;
use Tests\TestCase;

/**
 * The error page a reader actually meets.
 *
 * A wrong address used to come back as Laravel's own screen - a line of text on
 * an empty page, in English whatever the reader's language. It is the same card
 * the application shows a visitor with no session now: the mark, the number, the
 * sentence and one way back, in the reader's own language. These hold it to that,
 * and hold it to never showing what went wrong on the inside.
 */
class ErrorPageTest extends TestCase
{
    public function test_a_missing_page_answers_with_the_card_the_app_shows(): void
    {
        $response = $this->get('/ui/old-thing');

        $response->assertNotFound();
        $response->assertSee('That page does not exist');
        $response->assertSee("The address you followed is not one of the system's pages.");
        $response->assertSee('Back to the sign in page');
        $response->assertSee('404');
        // The mark is served from the application's own public directory, so the
        // page carries the brand even when the SPA build is what went missing.
        $response->assertSee('img/fpaus-logo.png');
    }

    public function test_the_browser_language_decides_the_page(): void
    {
        $response = $this->withHeader('Accept-Language', 'ar-EG,ar;q=0.9,en;q=0.8')
            ->get('/ui/old-thing');

        $response->assertNotFound();
        $response->assertSee('هذه الصفحة غير موجودة');
        $response->assertSee('الرجوع إلى صفحة الدخول');
        $response->assertSee('dir="rtl"', false);
    }

    public function test_an_english_browser_gets_english_even_when_arabic_follows(): void
    {
        $response = $this->withHeader('Accept-Language', 'en-US,en;q=0.9,ar;q=0.8')
            ->get('/ui/old-thing');

        $response->assertSee('That page does not exist');
        $response->assertSee('dir="ltr"', false);
    }

    public function test_there_is_no_language_switch_to_click(): void
    {
        // The language comes from the browser alone; an error page has no session
        // to remember a choice in, so it does not offer one.
        $this->get('/ui/old-thing?lang=ar')->assertDontSee('lang=ar', false);
    }

    public function test_a_fault_shows_the_same_card_and_nothing_from_the_inside(): void
    {
        config(['app.debug' => false]);

        Route::get('/_fault-for-the-error-page-test', function () {
            throw new RuntimeException('the password is hunter2');
        });

        $response = $this->get('/_fault-for-the-error-page-test');

        $response->assertStatus(500);
        $response->assertSee('Something went wrong on our side');
        $response->assertSee('Back to the sign in page');
        $response->assertDontSee('hunter2');
        $response->assertDontSee('RuntimeException');
    }
}
