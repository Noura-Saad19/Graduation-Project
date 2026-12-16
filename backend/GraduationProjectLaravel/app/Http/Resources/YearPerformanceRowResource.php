<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

/**
 * One row of a year-performance report (Reports::Year20xx).
 *
 * The column names carry the year - StudentPerformanceIn2017 and so on - so the
 * keys are built from the row's own Year column. That keeps the exact names the
 * pages read while the shape stays in one place instead of six near-identical
 * queries.
 */
class YearPerformanceRowResource extends JsonResource
{
    public function toArray($request)
    {
        $year = $this->Year;

        return [
            'CourseName' => $this->CourseName,
            'Year' => $this->Year,
            'StudentPerformanceIn'.$year => $this->{'StudentPerformanceIn'.$year},
            'TAPerformanceIn'.$year => $this->{'TAPerformanceIn'.$year},
            'DRPerformanceIn'.$year => $this->{'DRPerformanceIn'.$year},
        ];
    }
}
