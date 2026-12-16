<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

/**
 * One row of the failing-students report (Reports::QaReport).
 *
 * The keys are written out here so the response shape is stated in one place
 * instead of being whatever the SQL happens to select. A key that names a
 * column is the column's own name; the final grade is arithmetic, so it keeps
 * the name the page reads. The values are passed through untouched (no casts).
 */
class QaReportRowResource extends JsonResource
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
