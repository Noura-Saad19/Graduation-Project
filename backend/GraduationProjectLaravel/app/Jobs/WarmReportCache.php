<?php

namespace App\Jobs;

use App\Http\Controllers\Report\Reports;
use App\Queries\QaReportQuery;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Http\Request;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;

/** Warm the most commonly read pages after a warehouse import. */
class WarmReportCache implements ShouldQueue
{
    use Dispatchable;
    use InteractsWithQueue;
    use Queueable;
    use SerializesModels;

    public function handle(Reports $reports, QaReportQuery $qaReport): void
    {
        // A request object is what the report methods read their page window
        // from; these are the defaults a reader would get.
        $request = Request::create('/api/Reports', 'GET');

        for ($year = Reports::FIRST_YEAR; $year <= Reports::LAST_YEAR; $year++) {
            $reports->year($request, $year);
            $reports->failedStudents($request, $year);
            $reports->averageYear($year);
        }

        $reports->DeanReport();
        $qaReport->paginate(1, QaReportQuery::DEFAULT_PER_PAGE);
    }
}
