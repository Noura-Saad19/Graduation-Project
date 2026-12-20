<?php

namespace App\Support;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * What the demo shipped with, so a visitor's additions can be removed without
 * removing the demo itself.
 *
 * The warehouse is imported, not seeded, so there is no "run the seeder again"
 * to fall back on: the rows that are here the first time a copy is recorded are
 * the demo, and everything after that is a visitor's. Two kinds of damage are
 * undone, because visitors do two kinds: they add rows (an account, a course, an
 * exam, an import of their own) and those are deleted, and they change rows that
 * were already there (an exam's date, a course's name, a student's facts) and
 * those are written back from the copy.
 *
 * The warehouse tables key on doubles rather than auto-increment ids, and one of
 * them keys on `code`, so the key column is named per table and every comparison
 * is made on the string form of the key rather than on an integer.
 */
class DemoBaseline
{
    /**
     * The tables a visitor can write to, children before parents, with the column
     * that identifies a row in each.
     *
     * Tables with no key of their own (password_resets, doctor_password_resets)
     * are left out: they are short-lived rows with the address as their key, and
     * a copy of them would say nothing useful.
     */
    public const TABLES = [
        'import_rows' => 'id',
        'import_batches' => 'id',
        'student_facts' => 'id',
        'times' => 'id',
        'locations' => 'id',
        'lab_groups' => 'id',
        'exams' => 'id',
        'teacher_assistants' => 'id',
        'doctors' => 'id',
        'students' => 'id',
        'courses' => 'id',
        'departments' => 'code',
        'users' => 'id',
        'personal_access_tokens' => 'id',
        'failed_jobs' => 'id',
        'jobs' => 'id',
    ];

    /**
     * Record the rows that are here now as the demo's own.
     */
    public static function capture(): int
    {
        Schema::disableForeignKeyConstraints();

        try {
            DB::table('demo_baseline')->delete();

            $recorded = 0;

            foreach (self::TABLES as $table => $key) {
                if (! self::usable($table, $key)) {
                    continue;
                }

                DB::table($table)->orderBy($key)->chunk(200, function ($rows) use ($table, $key, &$recorded) {
                    $insert = [];

                    foreach ($rows as $row) {
                        $insert[] = [
                            'table_name' => $table,
                            'row_key' => (string) $row->{$key},
                            'payload' => json_encode($row),
                        ];
                    }

                    if ($insert !== []) {
                        DB::table('demo_baseline')->insert($insert);
                        $recorded += count($insert);
                    }
                });
            }

            return $recorded;
        } finally {
            Schema::enableForeignKeyConstraints();
        }
    }

    /**
     * Whether a baseline has been recorded. Without one nothing may be deleted:
     * an empty copy would mean every row is a visitor's.
     */
    public static function exists(): bool
    {
        return Schema::hasTable('demo_baseline') && DB::table('demo_baseline')->exists();
    }

    /**
     * Remove what came after the copy and write back what was changed.
     *
     * @return array{deleted: int, restored: int, kept: int, skipped: string[]}
     */
    public static function clean(): array
    {
        $counts = ['deleted' => 0, 'restored' => 0, 'kept' => 0, 'skipped' => []];

        // The checks are switched off outside the transaction on purpose: SQLite
        // ignores the pragma once a transaction is open, and the rows have to go
        // children first without it.
        Schema::disableForeignKeyConstraints();

        try {
            // One transaction, so a failure on the tenth table leaves the demo as
            // it was rather than half cleaned.
            DB::transaction(function () use (&$counts) {
                self::cleanTables($counts);
            });
        } finally {
            Schema::enableForeignKeyConstraints();
        }

        return $counts;
    }

    /**
     * Walk the tables and remove what is not in the copy.
     *
     * The warehouse is large - this installation holds 88,000 exam rows - so
     * nothing here pulls a table into memory or sends 99,000 keys in one
     * statement: MySQL refuses a prepared statement with that many placeholders,
     * and a run that did it would take minutes. Keys are compared as strings, a
     * chunk at a time, and a row is only written when it actually differs.
     *
     * @param  array{deleted: int, restored: int, kept: int, skipped: string[]}  $counts
     */
    private static function cleanTables(array &$counts): void
    {
        foreach (self::TABLES as $table => $key) {
            if (! self::usable($table, $key)) {
                $counts['skipped'][] = $table;

                continue;
            }

            $known = [];

            foreach (DB::table('demo_baseline')->where('table_name', $table)->pluck('row_key') as $value) {
                $known[(string) $value] = true;
            }

            $present = [];

            foreach (DB::table($table)->pluck($key) as $value) {
                $present[] = (string) $value;
            }

            // rows the demo did not ship with. An empty copy means the demo
            // shipped none of this table, so all of it is a visitor's.
            $extra = array_values(array_filter($present, fn ($value) => ! isset($known[$value])));

            foreach (array_chunk($extra, 500) as $chunk) {
                $counts['deleted'] += DB::table($table)->whereIn($key, $chunk)->delete();
            }

            DB::table('demo_baseline')->where('table_name', $table)->orderBy('row_key')
                ->chunk(500, function ($rows) use ($table, $key, &$counts) {
                    $keys = $rows->pluck('row_key')->map(fn ($value) => (string) $value)->all();

                    $current = DB::table($table)->whereIn($key, $keys)->get()
                        ->keyBy(fn ($row) => (string) $row->{$key});

                    foreach ($rows as $copy) {
                        $original = json_decode((string) $copy->payload, true);

                        if (! is_array($original)) {
                            continue;
                        }

                        $row = $current->get((string) $copy->row_key);

                        // rows the demo shipped with that are gone are put back
                        if ($row === null) {
                            DB::table($table)->insert($original);
                            $counts['restored']++;

                            continue;
                        }

                        // and the ones that were changed are written back. A row
                        // that matches is left alone: rewriting 88,000 rows that
                        // nobody touched is not a cleanup.
                        $drifted = false;

                        foreach ($original as $column => $expected) {
                            if ((string) ($row->{$column} ?? '') !== (string) ($expected ?? '')) {
                                $drifted = true;

                                break;
                            }
                        }

                        if ($drifted) {
                            DB::table($table)->where($key, $row->{$key})->update($original);
                            $counts['restored']++;
                        } else {
                            $counts['kept']++;
                        }
                    }
                });
        }
    }

    /**
     * A table is only touched when it exists and still has the column the copy
     * was keyed on, so a later migration cannot make this delete the wrong rows.
     */
    private static function usable(string $table, string $key): bool
    {
        return Schema::hasTable($table) && Schema::hasColumn($table, $key);
    }
}
