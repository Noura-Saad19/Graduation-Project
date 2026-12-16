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
            'full_name' => $this->full_name,
            'FinalGrade' => $this->FinalGrade,
            'course_name' => $this->course_name,
            'year' => $this->year,
            'credit_hours' => $this->credit_hours,
        ];
    }
}
