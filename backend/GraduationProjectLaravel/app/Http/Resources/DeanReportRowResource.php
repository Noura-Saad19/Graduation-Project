<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

/**
 * One row of the dean report (Reports::DeanReport): a doctor's average mark for
 * one course in one year.
 *
 * A doctor and a course are both "name" in their own table, so the query names
 * them apart - doctor_name and course_name - and the page reads those.
 */
class DeanReportRowResource extends JsonResource
{
    public function toArray($request)
    {
        return [
            'doctor_name' => $this->doctor_name,
            'course_name' => $this->course_name,
            'year' => $this->year,
            'AverageOfGrades' => $this->AverageOfGrades,
        ];
    }
}
