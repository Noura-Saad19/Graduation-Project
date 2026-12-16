<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

/**
 * One row of a year-performance report (Reports::Year20xx).
 *
 * The three performance columns carry the year in their alias -
 * StudentPerformanceIn2017 and so on - so the keys are built from the row's own
 * year. That keeps the exact names the pages read while the shape stays in one
 * place instead of six near-identical queries.
 */
class YearPerformanceRowResource extends JsonResource
{
    public function toArray($request)
    {
        $year = $this->year;

        return [
            'course_name' => $this->course_name,
            'year' => $this->year,
            'StudentPerformanceIn'.$year => $this->{'StudentPerformanceIn'.$year},
            'TAPerformanceIn'.$year => $this->{'TAPerformanceIn'.$year},
            'DRPerformanceIn'.$year => $this->{'DRPerformanceIn'.$year},
        ];
    }
}
