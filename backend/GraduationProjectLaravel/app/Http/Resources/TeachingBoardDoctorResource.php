<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

/**
 * One doctor on the teaching board.
 *
 * The department comes from the Doctor::department() relation, which the
 * controller eager loads, so the list stays two queries instead of a join.
 * "email" is lower case here because that is the column name the page reads.
 */
class TeachingBoardDoctorResource extends JsonResource
{
    public function toArray($request)
    {
        return [
            'DrID' => $this->DrID,
            'DrName' => $this->DrName,
            'MasterDegree' => $this->MasterDegree,
            'email' => $this->email,
            'Gender' => $this->Gender,
            'Department' => $this->department ? $this->department->DepartementName : null,
        ];
    }
}
