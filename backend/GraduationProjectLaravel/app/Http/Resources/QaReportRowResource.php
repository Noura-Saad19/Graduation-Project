<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

/**
 * One row of the failing-students report (Reports::QaReport).
 *
 * The keys are written out here so the response shape is stated in one place
 * instead of being whatever the SQL happens to select. They are the same names
 * the page already reads, and the values are passed through untouched (no
 * casts), so the JSON the frontend receives does not change.
 */
class QaReportRowResource extends JsonResource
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
