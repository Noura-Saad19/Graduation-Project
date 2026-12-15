<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Load the warehouse data that came out of the .bacpac in Dataset/.
 *
 * The .bacpac stores its rows in SQL Server's own binary format, so they were
 * decoded once, outside the application, and written to
 * database/warehouse/warehouse.ndjson.gz - one JSON object per line, each naming
 * its table and its row. This command puts them into whichever database the
 * application is pointed at, so the same file loads into MariaDB on a server and
 * into SQLite on a laptop.
 *
 * Nothing here rewrites a value: the rows are her data as it was exported. The
 * only change made during the export was to put one doctor's name back together
 * ("HaceroÄŸlu" was UTF-8 that had been read as Latin-1) and to turn SQL Server's
 * datetime pairs into timestamps.
 */
class ImportWarehouse extends Command
{
    protected $signature = 'warehouse:import
                            {--fresh : Empty the warehouse tables first}
                            {--chunk=500 : How many rows to insert per statement}';

    protected $description = 'Load the warehouse rows from database/warehouse/warehouse.ndjson.gz';

    public function handle()
    {
        $path = database_path('warehouse/warehouse.ndjson.gz');

        if (! is_file($path)) {
            $this->error('No warehouse file at '.$path);

            return 1;
        }

        $handle = gzopen($path, 'rb');

        if ($handle === false) {
            $this->error('Could not open '.$path);

            return 1;
        }

        $tables = [
            'departments', 'courses', 'students', 'doctors', 'teacherassistants',
            'exams', 'labgroups', 'locations', 'time', 'studentfacttables',
        ];

        if ($this->option('fresh')) {
            foreach ($tables as $table) {
                if (Schema::hasTable($table)) {
                    DB::table($table)->delete();
                }
            }
        }

        $chunkSize = max(1, (int) $this->option('chunk'));
        $buffers = [];
        $counts = [];

        $flush = function (string $table) use (&$buffers, &$counts) {
            if (empty($buffers[$table])) {
                return;
            }

            DB::table($table)->insert($buffers[$table]);
            $counts[$table] = ($counts[$table] ?? 0) + count($buffers[$table]);
            $buffers[$table] = [];
        };

        while (($line = gzgets($handle)) !== false) {
            $line = trim($line);

            if ($line === '') {
                continue;
            }

            $row = json_decode($line, true);

            if (! is_array($row) || ! isset($row['t'], $row['r'])) {
                fclose($handle);
                $this->error('The warehouse file has a line that is not a row.');

                return 1;
            }

            // The export keeps the .bacpac's own spelling; the application asks
            // for the plural (see the migration), so the one table that differs
            // is mapped here rather than rewritten in the file.
            $table = $row['t'] === 'studentfacttable' ? 'studentfacttables' : $row['t'];
            $buffers[$table][] = $row['r'];

            if (count($buffers[$table]) >= $chunkSize) {
                $flush($table);
            }
        }

        gzclose($handle);

        foreach (array_keys($buffers) as $table) {
            $flush($table);
        }

        foreach ($tables as $table) {
            $this->line(sprintf('%-20s %7d rows', $table, $counts[$table] ?? 0));
        }

        return 0;
    }
}
