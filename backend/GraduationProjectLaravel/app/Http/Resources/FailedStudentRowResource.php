<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

/**
 * One row of a per-year failing-students report (Reports::failedStudents).
 *
 * The same columns the QA report answers with, stated explicitly here so a
 * change to the query cannot quietly change the response shape. The mark is
 * "final_grade", the sum of the year work and the final exam, named for what it
 * holds rather than for the column it used to be read as.
 */
class FailedStudentRowResource extends JsonResource
{
    public function toArray($request)
    {
        return [
            'full_name' => $this->full_name,
            'final_grade' => $this->final_grade,
            'course_name' => $this->course_name,
            'year' => $this->year,
            'credit_hours' => $this->credit_hours,
        ];
    }
}
