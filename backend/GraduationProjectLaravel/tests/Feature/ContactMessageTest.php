<?php

namespace Tests\Feature;

use App\Mail\ContactMessage;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

/**
 * The contact form's endpoint.
 *
 * The form used to post to a third party from the browser with the sending key
 * in the page. It posts here now, so these are the two things worth holding it
 * to: a good message goes out from the application's mailbox with the sender as
 * the reply address, and a bad one is refused before anything is sent.
 */
class ContactMessageTest extends TestCase
{
    public function test_a_message_is_sent_to_the_academy_with_the_sender_as_the_reply_address()
    {
        Mail::fake();
        config(['mail.contact_to' => 'academy@example.test']);

        $this->postJson('/api/contact', [
            'name' => 'Noura Saad',
            'email' => 'noura@example.test',
            'subject' => 'Evening web development course',
            'message' => 'Do you run the web development course in the evening?',
        ])->assertOk()->assertJson(['status' => 200]);

        Mail::assertSent(ContactMessage::class, function (ContactMessage $mail) {
            return $mail->hasTo('academy@example.test')
                && $mail->hasReplyTo('noura@example.test')
                && $mail->senderName === 'Noura Saad'
                && $mail->subjectLine === 'Evening web development course'
                && $mail->bodyText === 'Do you run the web development course in the evening?';
        });
    }

    public function test_the_message_goes_to_the_from_address_when_no_contact_address_is_set()
    {
        Mail::fake();
        config(['mail.contact_to' => null, 'mail.from.address' => 'academy@example.test']);

        $this->postJson('/api/contact', [
            'name' => 'Noura Saad',
            'email' => 'noura@example.test',
            'subject' => 'A question',
            'message' => 'Hello',
        ])->assertOk();

        Mail::assertSent(ContactMessage::class, function (ContactMessage $mail) {
            return $mail->hasTo('academy@example.test');
        });
    }

    public function test_an_empty_form_is_refused_and_nothing_is_sent()
    {
        Mail::fake();

        $this->postJson('/api/contact', [])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['name', 'email', 'message']);

        Mail::assertNothingSent();
    }

    public function test_an_address_that_is_not_an_address_is_refused()
    {
        Mail::fake();

        $this->postJson('/api/contact', [
            'name' => 'Noura',
            'email' => 'not-an-address',
            'message' => 'Hello',
        ])->assertStatus(422)->assertJsonValidationErrors(['email']);

        Mail::assertNothingSent();
    }
}
