<?php

namespace App\Http\Controllers\Users;

use App\Http\Controllers\Controller;
use App\Models\Doctor;
use Illuminate\Auth\Events\PasswordReset;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Password;
use Illuminate\Validation\ValidationException;

class DoctorPasswordController extends Controller
{
    private const PASSWORD_RULE = 'required|string|min:12|max:72|confirmed';

    public function forgot(Request $request)
    {
        $data = $request->validate(['email' => 'required|email:rfc|max:255']);

        if (! Doctor::isDemoEmail($data['email'])) {
            Password::broker('doctors')->sendResetLink($data);
        }

        // Match the response for real, unknown, demo and throttled addresses.
        return response()->json(['message' => 'If that account can be reset, a reset link will be sent.'], 202);
    }

    public function reset(Request $request)
    {
        $data = $request->validate([
            'email' => 'required|email:rfc|max:255',
            'token' => 'required|string|max:128',
            'password' => self::PASSWORD_RULE,
        ]);
        $this->checkPasswordBytes($data['password']);

        $result = Doctor::isDemoEmail($data['email']) ? Password::INVALID_USER : DB::transaction(function () use ($data) {
            Doctor::where('email', $data['email'])->lockForUpdate()->first();

            return Password::broker('doctors')->reset($data, function (Doctor $doctor, string $password) {
                $this->savePassword($doctor, $password);
                event(new PasswordReset($doctor));
            });
        });

        if ($result !== Password::PASSWORD_RESET) {
            throw ValidationException::withMessages(['token' => 'This reset link is invalid or expired.']);
        }

        return response()->json(['message' => 'Password reset. Sign in with your new password.']);
    }

    public function change(Request $request)
    {
        $doctor = $request->user();
        abort_if(Doctor::isDemoEmail((string) $doctor->email), 403, 'Demo accounts cannot change passwords.');

        $data = $request->validate([
            'current_password' => 'required|string|max:255',
            'password' => self::PASSWORD_RULE.'|different:current_password',
        ]);
        $this->checkPasswordBytes($data['password']);

        DB::transaction(function () use ($doctor, $data) {
            $account = Doctor::query()->lockForUpdate()->findOrFail($doctor->getKey());

            if (! Hash::check($data['current_password'], $account->getAuthPassword())) {
                throw ValidationException::withMessages(['current_password' => 'The current password does not match.']);
            }

            $this->savePassword($account, $data['password']);
            Password::broker('doctors')->deleteToken($account);
        });

        if ($request->hasSession()) {
            Auth::guard('doctor')->logoutCurrentDevice();
            $request->session()->invalidate();
            $request->session()->regenerateToken();
        }

        return response()->json(['message' => 'Password changed. Sign in with your new password.']);
    }

    private function savePassword(Doctor $doctor, string $password): void
    {
        $doctor->forceFill(['password' => Hash::make($password)])->save();
        $doctor->tokens()->delete();
    }

    private function checkPasswordBytes(string $password): void
    {
        if (strlen($password) > 72 || strpos($password, "\0") !== false) {
            throw ValidationException::withMessages(['password' => 'Use a password of at most 72 bytes without null characters.']);
        }
    }
}
