<?php

namespace App\Console\Commands;

use App\Support\DemoBaseline;
use Illuminate\Console\Command;

/**
 * Take back what visitors added, and leave the demo exactly as it shipped.
 *
 * The warehouse is imported rather than seeded, so there is nothing to run again:
 * the rows recorded by `demo:baseline` are the demo, and this removes every row
 * that is not one of them, writes back the ones that were changed, and touches
 * nothing else.
 *
 * Safe to run while the site is live: it works in one transaction with the
 * foreign key checks off, so a failure rolls it back whole rather than leaving
 * the demo half cleaned.
 */
class CleanDemo extends Command
{
    protected $signature = 'demo:clean';

    protected $description = 'Remove what visitors added to the demo and write back what they changed';

    public function handle(): int
    {
        if (! config('demo.enabled')) {
            $this->error('Demo mode is off. Set DEMO_MODE=true in the environment, then run this command again.');

            return 1;
        }

        if (! DemoBaseline::exists()) {
            $this->error('No copy of the demo has been recorded, so there is nothing to compare against. Run demo:baseline first.');

            return 1;
        }

        $result = DemoBaseline::clean();

        $this->info(sprintf(
            'Demo cleaned: %d rows removed, %d written back, %d left as they were.',
            $result['deleted'],
            $result['restored'],
            $result['kept']
        ));

        if ($result['skipped'] !== []) {
            $this->warn('Skipped (table or key column missing): '.implode(', ', $result['skipped']));
        }

        return 0;
    }
}
