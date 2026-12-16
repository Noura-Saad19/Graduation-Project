<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

/**
 * One row of the dean report (Reports::DeanReport): a doctor's average mark for
 * one course in one year.
 */
class DeanReportRowResource extends JsonResource
{
    public function toArray($request)
    {
        return [
            'DrName' => $this->DrName,
            'CourseName' => $this->CourseName,
            'Year' => $this->Year,
            'AverageOfGrades' => $this->AverageOfGrades,
        ];
    }
}
