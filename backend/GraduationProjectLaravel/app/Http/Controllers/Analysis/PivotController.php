<?php

namespace App\Http\Controllers\Analysis;

use App\Http\Controllers\Controller;
use App\Models\Doctor;
use App\Support\Roles;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

/**
 * The cross-tab: any two dimensions of the warehouse against a measure.
 *
 * Every fixed report answers one question. This one lets the reader ask their
 * own, out of the same rows: what goes down the side, what goes across the top,
 * and what is measured in the cells.
 *
 * The dimension and the measure are keys in the lists below, never SQL from the
 * request: a key that is not in the list is refused, and the SQL is written
 * here. Nothing from the request reaches the query as a string.
 *
 * A doctor reads their own rows only, the same rows the reports give them, so
 * the offered dimensions are cut down to the ones that hold a value inside that
 * scope. A dimension a doctor's rows cannot fill is not offered at all, rather
 * than offered and answered with one empty bucket.
 *
 * A cell is an average over some number of rows, so every cell carries that
 * number: three records and three hundred are not the same evidence. A
 * combination with no rows is null, not zero, because zero is a mark a student
 * can really earn.
 */
class PivotController extends Controller
{
    /** How many values a dimension shows before it is cut to the top ones. */
    private const ROW_LIMIT = 12;

    private const COLUMN_LIMIT = 10;

    /**
     * The nine dimensions the fact table can group by.
     *
     * `join` is what the label is read from, `select` is the column aliased d1
     * (d2 for a second part, as a term needs a year and a month), `group` is the
     * same column named for the group by, and `format` turns the row into the
     * label the page shows.
     */
    private function dimensions(): array
    {
        return [
            'department' => [
                'label' => 'Department',
                'join' => ['departments', 'departments.code', '=', 'student_facts.department_code'],
                'select' => ['departments.department_name as d1'],
                'group' => ['departments.department_name'],
                'format' => fn ($record, $prefix) => $record->{$prefix . '1'} ?: 'No department',
            ],
            'course' => [
                'label' => 'Course',
                'join' => ['courses', 'courses.id', '=', 'student_facts.course_id'],
                'select' => ['courses.name as d1'],
                'group' => ['courses.name'],
                'format' => fn ($record, $prefix) => $record->{$prefix . '1'} ?: 'No course',
            ],
            'doctor' => [
                'label' => 'Doctor',
                'join' => ['doctors', 'doctors.id', '=', 'student_facts.doctor_id'],
                'select' => ['doctors.name as d1'],
                'group' => ['doctors.name'],
                'format' => fn ($record, $prefix) => $record->{$prefix . '1'} ?: 'No doctor',
            ],
            'assistant' => [
                'label' => 'Teaching assistant',
                'join' => ['teacher_assistants', 'teacher_assistants.id', '=', 'student_facts.ta_id'],
                'select' => ['teacher_assistants.name as d1'],
                'group' => ['teacher_assistants.name'],
                'format' => fn ($record, $prefix) => $record->{$prefix . '1'} ?: 'No assistant',
            ],
            'exam_type' => [
                'label' => 'Exam type',
                'join' => ['exams', 'exams.id', '=', 'student_facts.exam_id'],
                'select' => ['exams.exam_type as d1'],
                'group' => ['exams.exam_type'],
                'format' => fn ($record, $prefix) => $record->{$prefix . '1'} ?: 'No exam',
            ],
            'exam_level' => [
                'label' => 'Exam level',
                'order' => ['easy', 'medium', 'hard'],
                'join' => ['exams', 'exams.id', '=', 'student_facts.exam_id'],
                'select' => ['exams.exam_level as d1'],
                'group' => ['exams.exam_level'],
                'format' => fn ($record, $prefix) => $record->{$prefix . '1'} ?: 'No exam',
            ],
            'term' => [
                'label' => 'Term',
                'order' => 'recent',
                'join' => ['times', 'times.id', '=', 'student_facts.time_id'],
                'select' => ['times.year as d1', 'times.month as d2'],
                'group' => ['times.year', 'times.month'],
                'format' => fn ($record, $prefix) => $record->{$prefix . '1'} === null
                    ? 'No term'
                    : (int) $record->{$prefix . '1'} . ' ' . self::monthName((int) $record->{$prefix . '2'}),
            ],
            'group' => [
                'label' => 'Student group',
                'join' => ['lab_groups', 'lab_groups.id', '=', 'student_facts.group_id'],
                'select' => ['lab_groups.group_name as d1'],
                'group' => ['lab_groups.group_name'],
                'format' => fn ($record, $prefix) => $record->{$prefix . '1'} ?: 'No group',
            ],
            'location' => [
                'label' => 'Location',
                'join' => ['locations', 'locations.id', '=', 'student_facts.location_id'],
                'select' => ['locations.location_name as d1'],
                'group' => ['locations.location_name'],
                'format' => fn ($record, $prefix) => $record->{$prefix . '1'} ?: 'No location',
            ],
        ];
    }

    /**
     * The seven measures, each written once.
     *
     * Scores are stored as fractions of one (0.47 for 47) and read as marks or
     * percentages everywhere else in the app, so they are multiplied here. The
     * final mark is the two halves added, which is what the reports show.
     */
    private function measures(): array
    {
        return [
            'average_final_mark' => [
                'label' => 'Average final mark',
                'unit' => 'mark',
                'sql' => 'round(avg(student_facts.year_work + student_facts.final_work), 2)',
            ],
            'average_year_work' => [
                'label' => 'Average year work',
                'unit' => 'mark',
                'sql' => 'round(avg(student_facts.year_work), 2)',
            ],
            'average_assistant_score' => [
                'label' => 'Average assistant score',
                'unit' => 'percent',
                'sql' => 'round(avg(student_facts.ta_score) * 100, 2)',
            ],
            'average_doctor_score' => [
                'label' => 'Average doctor score',
                'unit' => 'percent',
                'sql' => 'round(avg(student_facts.doctor_score) * 100, 2)',
            ],
            'pass_rate' => [
                'label' => 'Pass rate',
                'unit' => 'percent',
                'sql' => 'round(avg(student_facts.course_success) * 100, 1)',
            ],
            'average_attendance' => [
                'label' => 'Average attendance',
                'unit' => 'percent',
                'sql' => 'round(avg(student_facts.attendance_percentage) * 100, 1)',
            ],
            'student_count' => [
                'label' => 'Students',
                'unit' => 'count',
                'sql' => 'count(*)',
            ],
        ];
    }

    private static function monthName(int $month): string
    {
        $names = [
            1 => 'January', 2 => 'February', 3 => 'March', 4 => 'April',
            5 => 'May', 6 => 'June', 7 => 'July', 8 => 'August',
            9 => 'September', 10 => 'October', 11 => 'November', 12 => 'December',
        ];

        return $names[$month] ?? ('Month ' . $month);
    }

    /** What this account may ask about, and what its rows can fill. */
    public function options(Request $request)
    {
        $dimensions = [];

        foreach ($this->dimensions() as $key => $dimension) {
            if ($this->holdsValues($dimension, $request->user())) {
                $dimensions[] = ['key' => $key, 'label' => $dimension['label']];
            }
        }

        $measures = [];
        foreach ($this->measures() as $key => $measure) {
            $measures[] = ['key' => $key, 'label' => $measure['label'], 'unit' => $measure['unit']];
        }

        return response()->json([
            'status' => 200,
            'role' => $request->user()->roleName(),
            'scoped' => $request->user()->roleName() === Roles::DOCTOR,
            'dimensions' => $dimensions,
            'measures' => $measures,
        ]);
    }

    /**
     * Whether the rows this account can read hold any value for that dimension.
     *
     * A left join with no match gives null. A dimension whose only value inside
     * the scope is null would put every row in one "No ..." bucket and say
     * nothing, so it is not offered.
     */
    private function holdsValues(array $dimension, $user): bool
    {
        $query = DB::table('student_facts')
            ->selectRaw('count(distinct ' . $dimension['group'][0] . ') as held');

        $this->applyJoin($query, $dimension);
        $this->scope($query, $user);

        $row = $query->first();

        return $row !== null && (int) $row->held > 0;
    }

    /** One cross-tab. */
    public function pivot(Request $request)
    {
        $request->validate([
            'row' => ['required', 'string', 'max:40'],
            'column' => ['required', 'string', 'max:40'],
            'measure' => ['required', 'string', 'max:40'],
        ]);

        $dimensions = $this->dimensions();
        $measures = $this->measures();

        $rowKey = (string) $request->input('row');
        $columnKey = (string) $request->input('column');
        $measureKey = (string) $request->input('measure');

        if (! isset($dimensions[$rowKey]) || ! isset($dimensions[$columnKey]) || ! isset($measures[$measureKey])) {
            return response()->json([
                'status' => 422,
                'message' => 'That is not a dimension or a measure this page offers.',
            ], 422);
        }

        if ($rowKey === $columnKey) {
            return response()->json([
                'status' => 422,
                'message' => 'A cross-tab needs two different dimensions.',
            ], 422);
        }

        $row = $dimensions[$rowKey];
        $column = $dimensions[$columnKey];
        $measure = $measures[$measureKey];

        $cells = $this->aggregate($row, $column, $measure, $request->user(), true);
        $rowTotals = $this->aggregate($row, null, $measure, $request->user(), false);
        $columnTotals = $this->aggregate(null, $column, $measure, $request->user(), false);
        $grand = $this->aggregate(null, null, $measure, $request->user(), false);

        // A dimension can hold two hundred values - every course in the college -
        // and a table that long teaches nothing: the numbers run together and the
        // shape of the answer is lost. The page keeps the values that matter most
        // for this measure and says how many it left out. The totals are still
        // over everything, and the page says so rather than letting a reader add
        // up a column that no longer adds up.
        $rowLimit = (int) ($request->input('row_limit') ?: self::ROW_LIMIT);
        $columnLimit = (int) ($request->input('column_limit') ?: self::COLUMN_LIMIT);

        $allRows = $cells['rows'];
        $allColumns = $cells['columns'];

        $rows = $this->topValues($allRows, $rowTotals['values'], $rowLimit, $row);
        $columns = $this->topValues($allColumns, $columnTotals['values'], $columnLimit, $column);

        return response()->json([
            'status' => 200,
            'pivot' => [
                'row' => ['key' => $rowKey, 'label' => $row['label']],
                'column' => ['key' => $columnKey, 'label' => $column['label']],
                'measure' => ['key' => $measureKey, 'label' => $measure['label'], 'unit' => $measure['unit']],
                'rows' => $rows,
                'columns' => $columns,
                'rows_total' => count($allRows),
                'columns_total' => count($allColumns),
                'row_limit' => $rowLimit,
                'column_limit' => $columnLimit,
                'row_cut' => $this->describeCut($rows, $allRows, $row),
                'column_cut' => $this->describeCut($columns, $allColumns, $column),
                'cells' => (object) array_map(fn ($byColumn) => (object) $byColumn, $cells['values']),
                'row_totals' => (object) $rowTotals['values'],
                'column_totals' => (object) $columnTotals['values'],
                'grand_total' => $grand['values']['total'] ?? null,
                'records' => $grand['values']['total']['records'] ?? 0,
            ],
        ]);
    }

    /**
     * One aggregate pass, grouped by the dimensions it is given.
     *
     * Called with both for the cells, one at a time for the row and column
     * totals, and neither for the grand total. Every pass is aggregated by the
     * database rather than by averaging averages in PHP, because the average of
     * two averages is not the average.
     */
    private function aggregate(?array $row, ?array $column, array $measure, $user, bool $full): array
    {
        $select = [];
        $group = [];

        if ($row !== null) {
            $select = array_merge($select, $row['select']);
            $group = array_merge($group, $row['group']);
        }

        if ($column !== null) {
            $columnSelect = [];
            foreach ($column['select'] as $expression) {
                $columnSelect[] = preg_replace('/\bd(\d)\b/', 'c$1', $expression);
            }
            $select = array_merge($select, $columnSelect);
            $group = array_merge($group, $column['group']);
        }

        $select[] = $measure['sql'] . ' as measure_value';
        $select[] = 'count(*) as underlying';

        $query = DB::table('student_facts')->selectRaw(implode(', ', $select));

        // Two dimensions can read the same table - exam type and exam level are
        // both columns of exams - and the same table cannot be joined twice
        // without the column names becoming ambiguous. One join per table.
        $joined = [];
        foreach ([$row, $column] as $dimension) {
            if ($dimension !== null && ! isset($joined[$dimension['join'][0]])) {
                $this->applyJoin($query, $dimension);
                $joined[$dimension['join'][0]] = true;
            }
        }

        $this->scope($query, $user);

        if ($group !== []) {
            $query->groupByRaw(implode(', ', $group));
        }

        $values = [];
        $rowLabels = [];
        $columnLabels = [];

        foreach ($query->get() as $record) {
            $rowLabel = $row !== null ? $row['format']($record, 'd') : null;
            $columnLabel = $column !== null ? $column['format']($record, 'c') : null;

            $cell = [
                'value' => $record->measure_value === null ? null : (float) $record->measure_value,
                'records' => (int) $record->underlying,
            ];

            if ($full) {
                $rowLabels[$rowLabel] = true;
                $columnLabels[$columnLabel] = true;
                $values[$rowLabel][$columnLabel] = $cell;
            } elseif ($row !== null) {
                $rowLabels[$rowLabel] = true;
                $values[$rowLabel] = $cell;
            } elseif ($column !== null) {
                $columnLabels[$columnLabel] = true;
                $values[$columnLabel] = $cell;
            } else {
                $values['total'] = $cell;
            }
        }

        $rows = array_map('strval', array_keys($rowLabels));
        $columns = array_map('strval', array_keys($columnLabels));
        sort($rows, SORT_NATURAL | SORT_FLAG_CASE);
        sort($columns, SORT_NATURAL | SORT_FLAG_CASE);

        return ['rows' => $rows, 'columns' => $columns, 'values' => $values];
    }

    /**
     * The values of one dimension worth showing, in the order they matter.
     *
     * Ordered by the measure itself, so the top of a table is the top of the
     * thing being measured rather than the alphabet: for an average mark the
     * highest come first, for a count the largest. A value the measure could not
     * be computed for sorts last rather than first.
     */
    private function topValues(array $values, array $totals, int $limit, array $dimension = []): array
    {
        $order = $dimension['order'] ?? 'measure';

        if ($order === 'recent') {
            // A date axis is always chronological, and when it has to be cut it
            // keeps the newest values: the current term is the one a tutor can
            // still act on, and a year that jumps backwards reads as a bug.
            $sorted = $values;
            usort($sorted, fn ($a, $b) => strnatcasecmp((string) $a, (string) $b));

            return array_slice($sorted, max(0, count($sorted) - max(1, $limit)));
        }

        usort($values, function ($a, $b) use ($totals, $order) {
            if ($order === 'label') {
                return strnatcasecmp((string) $a, (string) $b);
            }

            if (is_array($order)) {
                $left = array_search($a, $order, true);
                $right = array_search($b, $order, true);

                return ($left === false ? PHP_INT_MAX : $left) <=> ($right === false ? PHP_INT_MAX : $right);
            }

            $left = $totals[$a] ?? null;
            $right = $totals[$b] ?? null;

            $leftValue = $left === null || $left['value'] === null ? -INF : $left['value'];
            $rightValue = $right === null || $right['value'] === null ? -INF : $right['value'];

            if ($leftValue === $rightValue) {
                return strnatcasecmp((string) $a, (string) $b);
            }

            return $rightValue <=> $leftValue;
        });

        $kept = array_slice($values, 0, max(1, $limit));

        // A dimension with an order of its own - a term, an exam level - is cut
        // to the values that matter and then shown in that order, so a timeline
        // does not read as a ranking.
        if ($order !== 'measure') {
            $position = array_flip($kept);
            $kept = array_keys($position);
            usort($kept, function ($a, $b) use ($order) {
                if ($order === 'label') {
                    return strnatcasecmp((string) $a, (string) $b);
                }

                $left = array_search($a, $order, true);
                $right = array_search($b, $order, true);

                return ($left === false ? PHP_INT_MAX : $left) <=> ($right === false ? PHP_INT_MAX : $right);
            });
        }

        return $kept;
    }

    /** What the page needs to say about a cut axis, or null when nothing was cut. */
    private function describeCut(array $shown, array $all, array $dimension): ?array
    {
        if (count($shown) >= count($all)) {
            return null;
        }

        return [
            'shown' => count($shown),
            'total' => count($all),
            'by' => ($dimension['order'] ?? 'measure') === 'recent' ? 'recency' : 'measure',
        ];
    }

    private function applyJoin($query, array $dimension): void
    {
        [$table, $first, $operator, $second] = $dimension['join'];
        $query->leftJoin($table, $first, $operator, $second);
    }

    /** A doctor reads their own rows; qa and dean read the college. */
    private function scope($query, $user): void
    {
        if ($user instanceof Doctor && $user->roleName() === Roles::DOCTOR) {
            $query->where('student_facts.doctor_id', $user->id);
        }
    }
}
