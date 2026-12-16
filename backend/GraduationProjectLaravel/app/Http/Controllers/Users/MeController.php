<?php

namespace App\Http\Controllers\Users;

use App\Http\Controllers\Controller;
use App\Models\Doctor;
use Illuminate\Http\Request;

/**
 * Who the token belongs to, and what it may reach.
 *
 * The sign-in answer carries the doctor's own row already. This is the small
 * answer a page asks for when it only needs to know which dashboard to draw,
 * and it is where the role comes from now that the API enforces it.
 */
class MeController extends Controller
{
    public function show(Request $request)
    {
        $user = $request->user();

        return response()->json([
            'status' => 200,
            'role' => $user->roleName(),
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'can_change_password' => ! Doctor::isDemoEmail((string) $user->email),
        ]);
    }
}
