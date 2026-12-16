<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

/**
 * One row of a year-performance report (Reports::year).
 *
 * The three performance columns used to carry the year in their names -
 * StudentPerformanceIn2017 and so on - which is why the page had six copies of
 * itself. They are named for what they hold now, so the same names answer for
 * every year and the year is a value in the row, not part of a name.
 */
class YearPerformanceRowResource extends JsonResource
{
    public function toArray($request)
    {
        return [
            'course_name' => $this->course_name,
            'year' => $this->year,
            'student_performance' => $this->student_performance,
            'ta_performance' => $this->ta_performance,
            'dr_performance' => $this->dr_performance,
        ];
    }
}
