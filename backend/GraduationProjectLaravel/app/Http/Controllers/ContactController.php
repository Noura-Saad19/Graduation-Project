<?php

namespace App\Http\Controllers;

use App\Http\Requests\ContactMessageRequest;
use App\Mail\ContactMessage;
use Illuminate\Support\Facades\Mail;

/**
 * The contact form's one endpoint.
 *
 * The browser posts here and the application sends the message from its own
 * mailbox, so no sending key lives in the page and the address the message goes
 * to is a setting rather than something a reader of the JavaScript can change.
 */
class ContactController extends Controller
{
    public function send(ContactMessageRequest $request)
    {
        $data = $request->validated();

        $to = config('mail.contact_to') ?: config('mail.from.address');

        if (! $to) {
            return response()->json([
                'status' => 500,
                'message' => 'The academy has not set an address to receive messages yet.',
            ], 500);
        }

        Mail::to($to)->send(new ContactMessage($data['name'], $data['email'], $data['subject'], $data['message']));

        return response()->json([
            'status' => 200,
            'message' => 'Thank you - your message is on its way.',
        ]);
    }
}
