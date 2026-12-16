<?php

namespace App\Http\Controllers;

use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Foundation\Bus\DispatchesJobs;
use Illuminate\Foundation\Validation\ValidatesRequests;
use Illuminate\Routing\Controller as BaseController;

class Controller extends BaseController
{
    use AuthorizesRequests, DispatchesJobs, ValidatesRequests;

    /**
     * The answer a doctor gets for a course that is not theirs.
     *
     * A course that does not exist is answered the same way, so the reply never
     * says which course names the college has.
     */
    protected function refuseForeignCourse()
    {
        return response()->json([
            'status' => 403,
            'message' => 'This course is not one of yours.',
        ], 403);
    }
}
