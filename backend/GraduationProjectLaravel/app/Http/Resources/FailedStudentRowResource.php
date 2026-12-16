<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

/**
 * One row of a per-year failing-students report (Reports::FailedStudent20xx).
 *
 * Same columns as the failing-students report, stated explicitly here so a
 * change to the query cannot quietly change the response shape.
 */
class FailedStudentRowResource extends JsonResource
{
    public function toArray($request)
    {
        return [
            'FullName' => $this->FullName,
            'FinalGrade' => $this->FinalGrade,
            'CourseName' => $this->CourseName,
            'Year' => $this->Year,
            'CreditHours' => $this->CreditHours,
        ];
    }
}
