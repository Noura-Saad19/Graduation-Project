<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

/**
 * One teaching assistant on the teaching board. Note the capital "Email": the
 * assistants table names the column that way, and the page reads it that way.
 */
class TeachingBoardAssistantResource extends JsonResource
{
    public function toArray($request)
    {
        return [
            'TAID' => $this->TAID,
            'TAName' => $this->TAName,
            'Email' => $this->Email,
            'OfficeHours' => $this->OfficeHours,
            'Gender' => $this->Gender,
            'Department' => $this->department ? $this->department->DepartementName : null,
        ];
    }
}
