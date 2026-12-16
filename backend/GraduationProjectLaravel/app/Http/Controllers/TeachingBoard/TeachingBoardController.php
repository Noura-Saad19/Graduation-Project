<?php

namespace App\Http\Controllers\TeachingBoard;

use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\DB;

class TeachingBoardController extends Controller
{
    // Everyone who teaches: the doctors with the role their degree gives them and
    // the teaching assistants, each with the department they belong to.
    public function members()
    {
        $doctors = DB::select('select doctors.DrID, doctors.DrName, doctors.MasterDegree,
                                      doctors.email, doctors.Gender,
                                      departments.DepartementName AS Department
                               from doctors
                               left join departments on departments.Dep_code = doctors.DepartmentID
                               order by doctors.DrName;');

        $assistants = DB::select('select teacherassistants.TAID, teacherassistants.TAName,
                                         teacherassistants.Email, teacherassistants.OfficeHours,
                                         teacherassistants.Gender,
                                         departments.DepartementName AS Department
                                  from teacherassistants
                                  left join departments on departments.Dep_code = teacherassistants.DepartmentID
                                  order by teacherassistants.TAName;');

        return response()->json([
            'status' => 200,
            'Doctors' => $doctors,
            'Assistants' => $assistants,
        ]);
    }
}
