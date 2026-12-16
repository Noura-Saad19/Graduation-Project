<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

/**
 * One doctor on the teaching board.
 *
 * The department comes from the Doctor::department() relation, which the
 * controller eager loads, so the list stays two queries instead of a join.
 */
class TeachingBoardDoctorResource extends JsonResource
{
    public function toArray($request)
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'master_degree' => $this->master_degree,
            'email' => $this->email,
            'gender' => $this->gender,
            'Department' => $this->department ? $this->department->department_name : null,
        ];
    }
}
