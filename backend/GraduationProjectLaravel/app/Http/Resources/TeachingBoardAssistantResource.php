<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

/**
 * One teaching assistant on the teaching board, with the department they
 * belong to, by name.
 */
class TeachingBoardAssistantResource extends JsonResource
{
    public function toArray($request)
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'email' => $this->email,
            'office_hours' => $this->office_hours,
            'gender' => $this->gender,
            'Department' => $this->department ? $this->department->department_name : null,
        ];
    }
}
