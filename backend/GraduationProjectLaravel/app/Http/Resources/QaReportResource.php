<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

/**
 * The QA report's answer: one page of failing students, and where the page is.
 *
 * The shape used to be built by hand in the controller, next to the SQL and the
 * page arithmetic. It is stated here now, once, so a change to the report and a
 * change to its shape are two different edits.
 *
 * The answer is not wrapped in "data": the page reads these keys at the top
 * level, the way every other report in this API answers.
 */
class QaReportResource extends JsonResource
{
    public static $wrap = null;

    public function toArray($request)
    {
        return [
            'status' => 200,
            'Students' => QaReportRowResource::collection($this->resource->items()),
            'total' => $this->resource->total(),
            'page' => $this->resource->currentPage(),
            'per_page' => $this->resource->perPage(),
            'last_page' => $this->resource->lastPage(),
        ];
    }
}
