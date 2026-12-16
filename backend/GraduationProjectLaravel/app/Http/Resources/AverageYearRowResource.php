<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

/**
 * The single average row behind a year's dashboard (Reports::AverageYear20xx).
 */
class AverageYearRowResource extends JsonResource
{
    public function toArray($request)
    {
        return [
            'DRScore' => $this->DRScore,
            'TAScore' => $this->TAScore,
            'Year' => $this->Year,
        ];
    }
}
