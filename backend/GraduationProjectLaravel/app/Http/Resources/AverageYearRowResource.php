<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

/**
 * The single average row behind a year's dashboard (Reports::AverageYear20xx).
 *
 * The keys are the schema's words: times.year is a year, and the two averages
 * keep the names the charts were drawn against.
 */
class AverageYearRowResource extends JsonResource
{
    public function toArray($request)
    {
        return [
            'DRScore' => $this->DRScore,
            'TAScore' => $this->TAScore,
            'year' => $this->year,
        ];
    }
}
