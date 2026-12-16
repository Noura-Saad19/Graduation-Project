<?php

namespace App\Http\Controllers\TeachingBoard;

use App\Http\Controllers\Controller;
use App\Models\Doctor;
use App\Models\TeachingAssistant;
use App\Http\Resources\TeachingBoardAssistantResource;
use App\Http\Resources\TeachingBoardDoctorResource;

class TeachingBoardController extends Controller
{
    // Everyone who teaches: the doctors with the role their degree gives them and
    // the teaching assistants, each with the department they belong to.
    //
    // Read through the models and their relations instead of a hand-written join:
    // a doctor's department is Doctor::department(), so the query that fetches it
    // is Eloquent's to write. Two queries per list - the rows, then the
    // departments they point at - rather than a join repeated in SQL here.
    public function members()
    {
        $doctors = Doctor::with('department')
            ->orderBy('DrName')
            ->get();

        $assistants = TeachingAssistant::with('department')
            ->orderBy('TAName')
            ->get();

        // Each row's shape is stated in its resource class rather than built by
        // hand here, so the two lists cannot drift apart from what the page reads.
        return response()->json([
            'status' => 200,
            'Doctors' => TeachingBoardDoctorResource::collection($doctors),
            'Assistants' => TeachingBoardAssistantResource::collection($assistants),
        ]);
    }
}
