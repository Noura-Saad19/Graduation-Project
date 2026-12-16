<?php

namespace App\Http\Requests;

use App\Queries\QaReportQuery;
use Illuminate\Foundation\Http\FormRequest;

/**
 * The page window the QA report is asked for.
 *
 * Both values are optional and have always been forgiving: a page below 1 is
 * the first page, a page size outside 1..200 is pulled back to the nearest end,
 * and anything that is not a number is the default. That is unchanged, and it is
 * why the values are normalized before the rules look at them: a caller that
 * sends nothing, or sends nonsense, still gets the page it used to get, and the
 * rules below then hold what the query is given.
 */
class QaReportRequest extends FormRequest
{
    public function authorize()
    {
        return true;
    }

    protected function prepareForValidation()
    {
        $this->merge([
            'page' => max(1, (int) $this->input('page', 1)),
            'per_page' => max(1, min(
                QaReportQuery::MAX_PER_PAGE,
                (int) $this->input('per_page', QaReportQuery::DEFAULT_PER_PAGE)
            )),
        ]);
    }

    public function rules()
    {
        return [
            'page' => ['required', 'integer', 'min:1'],
            'per_page' => ['required', 'integer', 'min:1', 'max:'.QaReportQuery::MAX_PER_PAGE],
        ];
    }

    public function page(): int
    {
        return (int) $this->input('page');
    }

    public function perPage(): int
    {
        return (int) $this->input('per_page');
    }
}
