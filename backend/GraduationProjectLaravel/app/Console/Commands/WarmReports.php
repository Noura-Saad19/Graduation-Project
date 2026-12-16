<?php

namespace App\Console\Commands;

use App\Jobs\WarmReportCache;
use Illuminate\Console\Command;

/**
 * Fill the report cache now, without waiting for the queue worker.
 *
 * The same work the import queues. It is here for the machine where nothing is
 * running in the background: run it by hand after an import and the first reader
 * still gets the cached answer.
 */
class WarmReports extends Command
{
    protected $signature = 'reports:warm';

    protected $description = 'Read every year report once so the cache is warm';

    public function handle()
    {
        $this->info('Warming the report cache...');

        app()->call([new WarmReportCache(), 'handle']);

        $this->info('Done.');

        return 0;
    }
}
