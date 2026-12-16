<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

/**
 * One row of the failing-students report (Reports::QaReport).
 *
 * The keys are written out here so the response shape is stated in one place
 * instead of being whatever the SQL happens to select. A key that names a
 * column is the column's own name; the mark is arithmetic, so it is
 * "final_grade" - the same name the per-year failing-students report uses for
 * the same number. The values are passed through untouched (no casts).
 */
class QaReportRowResource extends JsonResource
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
