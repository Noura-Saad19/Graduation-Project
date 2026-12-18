<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

/**
 * What the contact form is allowed to send.
 *
 * The form used to post straight to a third party from the browser, which put
 * the sending key in the page. It posts here now, so the limits live here.
 */
class ContactMessageRequest extends FormRequest
{
    public function authorize()
    {
        return true;
    }

    public function rules()
    {
        return [
            'name' => ['required', 'string', 'max:100'],
            'email' => ['required', 'email', 'max:150'],
            'subject' => ['required', 'string', 'max:150'],
            'message' => ['required', 'string', 'max:2000'],
        ];
    }

    public function messages()
    {
        return [
            'name.required' => 'Tell us your name so the reply has someone to address.',
            'email.required' => 'We need an address to reply to.',
            'email.email' => 'That does not look like an email address.',
            'subject.required' => 'Write a subject so the message is filed under it.',
            'subject.max' => 'Keep the subject under 150 characters.',
            'message.required' => 'Write a message and we will answer it.',
            'message.max' => 'Keep the message under 2000 characters.',
        ];
    }
}
