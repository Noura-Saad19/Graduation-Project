<?php

namespace App\Http\Controllers\TeachingBoard;

use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\DB;

class TeachingBoardController extends Controller
{
    // Everyone who teaches: the doctors and the teaching assistants. The data has
    // no department for a person, so nothing here claims one.
    public function members()
    {
        $doctors = DB::select('select DrID, DrName, MasterDegree, email, Gender
                               from doctors
                               order by DrName;');

        $assistants = DB::select('select TAID, TAName, Email, OfficeHours, Gender
                                  from teacherassistants
                                  order by TAName;');

        return response()->json([
            'status' => 200,
            'Doctors' => $doctors,
            'Assistants' => $assistants,
        ]);
    }
}
