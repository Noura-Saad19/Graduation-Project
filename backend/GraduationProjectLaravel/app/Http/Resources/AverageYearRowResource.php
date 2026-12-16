<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

/**
 * The single average row behind a year's dashboard (Reports::averageYear).
 *
 * The two averages are named for what they hold: the doctor's score and the
 * teaching assistant's score, each a percentage. They used to be DRScore and
 * TAScore, the exporter's spelling, and they are answered under the neutral
 * "totals" key now that the year is in the address.
 */
class AverageYearRowResource extends JsonResource
{
    public function toArray($request)
    {
        return [
            'dr_score' => $this->dr_score,
            'ta_score' => $this->ta_score,
            'year' => $this->year,
        ];
    }
}
