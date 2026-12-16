<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

/**
 * What a sign-in has to carry.
 *
 * Both fields are read straight out of the request by the controller, so a
 * request without them would be looked up as an empty address. They are
 * checked here instead.
 *
 * The shape of the address is not checked. A malformed one finds no doctor and
 * is answered 401 "Username or Password is not matched", the same answer a
 * wrong password gets, so the sign-in screen keeps one way to fail - it reads
 * the 401 and shows it, and would show a 422 as "the server did not answer".
 */
class LoginRequest extends FormRequest
{
    public function authorize()
    {
        return true;
    }

    public function rules()
    {
        return [
            'email' => ['required', 'string', 'max:255'],
            'password' => ['required', 'string', 'max:255'],
        ];
    }

    public function messages()
    {
        return [
            'email.required' => 'Enter the email address of your account.',
            'password.required' => 'Enter your password.',
            'email.string' => 'That email address is not text.',
            'password.string' => 'That password is not text.',
            'email.max' => 'That email address is longer than any address on file.',
            'password.max' => 'That password is longer than any password we accept.',
        ];
    }
}
