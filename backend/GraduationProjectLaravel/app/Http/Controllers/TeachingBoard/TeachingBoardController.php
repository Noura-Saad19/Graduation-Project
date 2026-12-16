<?php

namespace App\Http\Controllers\TeachingBoard;

use App\Http\Controllers\Controller;
use App\Models\Doctor;
use App\Models\TeachingAssistant;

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
            ->get()
            ->map(function (Doctor $doctor) {
                return [
                    'DrID' => $doctor->DrID,
                    'DrName' => $doctor->DrName,
                    'MasterDegree' => $doctor->MasterDegree,
                    'email' => $doctor->email,
                    'Gender' => $doctor->Gender,
                    'Department' => $doctor->department ? $doctor->department->DepartementName : null,
                ];
            });

        $assistants = TeachingAssistant::with('department')
            ->orderBy('TAName')
            ->get()
            ->map(function (TeachingAssistant $assistant) {
                return [
                    'TAID' => $assistant->TAID,
                    'TAName' => $assistant->TAName,
                    'Email' => $assistant->Email,
                    'OfficeHours' => $assistant->OfficeHours,
                    'Gender' => $assistant->Gender,
                    'Department' => $assistant->department ? $assistant->department->DepartementName : null,
                ];
            });

        return response()->json([
            'status' => 200,
            'Doctors' => $doctors,
            'Assistants' => $assistants,
        ]);
    }
}
