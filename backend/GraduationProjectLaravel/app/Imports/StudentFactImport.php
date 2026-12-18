<?php

namespace App\Imports;

use App\Models\Course;
use App\Models\Department;
use App\Models\Doctor;
use App\Models\Exam;
use App\Models\ImportBatch;
use App\Models\ImportRow;
use App\Models\Student;
use App\Models\StudentFactTable;
use Illuminate\Support\Facades\DB;
use PhpOffice\PhpSpreadsheet\IOFactory;

/**
 * The faculty's own sheet, in.
 *
 * A sheet is read once into a plan: every line is either accepted with the row
 * it would write, or rejected with the reason. Nothing is written until the
 * plan has been looked at, and the write itself is one transaction, so a sheet
 * with bad rows either lands whole or not at all - it never half-imports.
 *
 * The columns are the ones the warehouse already holds, in the order a faculty
 * clerk would fill them:
 *
 *   student_id, student_name, course_name, doctor_email, ta_email,
 *   department_code, exam_type, exam_level, year, month,
 *   year_work, final_work, attendance_percentage
 *
 * `attendance_percentage` is accepted either as a fraction (0.47) or as a
 * percentage (47), because both are in circulation; it is stored as the
 * fraction the rest of the system reads.
 */
class StudentFactImport
{
    public const COLUMNS = [
        'student_id', 'student_name', 'course_name', 'doctor_email', 'ta_email',
        'department_code', 'exam_type', 'exam_level', 'year', 'month',
        'year_work', 'final_work', 'attendance_percentage',
    ];

    private string $path;

    private string $fileName;

    public function __construct(string $path, string $fileName)
    {
        $this->path = $path;
        $this->fileName = $fileName;
    }

    /** Read the sheet and decide, line by line, without writing anything. */
    public function plan(): array
    {
        $sheet = IOFactory::load($this->path)->getActiveSheet();
        $lines = $sheet->toArray(null, true, true, false);

        if ($lines === [] || $lines === null) {
            return ['rows' => [], 'rejections' => [$this->lineRejection(1, $this->reject('import.reason.empty', [], 'The sheet is empty.'))]];
        }

        $header = array_map(function ($cell) {
            return strtolower(trim((string) $cell));
        }, array_shift($lines));

        $missing = array_diff(self::COLUMNS, $header);
        if ($missing !== []) {
            return ['rows' => [], 'rejections' => [$this->lineRejection(1, $this->reject(
                'import.reason.header',
                ['columns' => implode(', ', $missing)],
                'The header is missing: ' . implode(', ', $missing) . '.'
            ))]];
        }

        $index = array_flip($header);
        $courses = Course::all()->keyBy(function ($course) {
            return mb_strtolower(trim($course->name));
        });
        $doctors = Doctor::all()->keyBy(function ($doctor) {
            return mb_strtolower(trim((string) $doctor->email));
        });
        // A department is accepted by the code the warehouse uses and by the
        // name the system shows everywhere else, in either case: a sheet that
        // says "IT" is not wrong, and it used to be refused as "not a
        // department" because only the bare number was looked up.
        $departments = [];
        foreach (Department::all() as $department) {
            $departments[(string) $department->code] = $department;
            $departments[mb_strtoupper(trim((string) $department->department_name))] = $department;
        }
        // The times table has no model of its own; it is read as rows.
        $times = DB::table('times')->get()->keyBy(function ($time) {
            return (int) $time->year . '-' . (int) $time->month;
        });

        $rows = [];
        $rejections = [];
        $seen = [];

        foreach ($lines as $offset => $cells) {
            $line = $offset + 2;   // the header is line 1
            $value = function ($name) use ($cells, $index) {
                return isset($cells[$index[$name]]) ? trim((string) $cells[$index[$name]]) : '';
            };

            $row = [];
            foreach (self::COLUMNS as $column) {
                $row[$column] = $value($column);
            }

            if (implode('', $row) === '') {
                continue;           // a blank line is not a rejected row
            }

            $reason = $this->reason($row, $courses, $doctors, $departments, $times);
            $key = $row['student_id'] . '|' . mb_strtolower($row['course_name']) . '|' . $row['year'] . '-' . $row['month'];

            if ($reason === null && isset($seen[$key])) {
                $reason = $this->reject(
                    'import.reason.duplicate',
                    ['line' => $seen[$key]],
                    'The same student, course and term appears again on line ' . $seen[$key] . '.'
                );
            }

            if ($reason !== null) {
                $rejections[] = $this->lineRejection($line, $reason, $row);
                continue;
            }

            $seen[$key] = $line;
            $row['course_id'] = $courses[mb_strtolower($row['course_name'])]->id;
            $row['doctor_id'] = $doctors[mb_strtolower($row['doctor_email'])]->id;
            $row['time_id'] = $times[(int) $row['year'] . '-' . (int) $row['month']]->id;
            $row['attendance'] = $this->attendance($row['attendance_percentage']);
            $rows[] = ['line' => $line, 'row' => $row];
        }

        return ['rows' => $rows, 'rejections' => $rejections];
    }


    /**
     * A refusal, as a key and the values it needs, beside the English sentence.
     *
     * The page that shows a refused line says it in the language it is being read
     * in; anything else that reads this - a test, a script - still gets the
     * sentence it always got.
     */
    private function reject(string $key, array $params, string $message): array
    {
        return ['key' => $key, 'params' => $params, 'message' => $message];
    }

    /** One refused line: its number, the sentence, the key beside it, and the row. */
    private function lineRejection(int $line, array $reason, ?array $payload = null): array
    {
        $rejection = [
            'line' => $line,
            'reason' => $reason['message'],
            'reason_key' => $reason['key'],
            'reason_params' => $reason['params'],
        ];

        if ($payload !== null) {
            $rejection['payload'] = $payload;
        }

        return $rejection;
    }

    /** The reason a line cannot be written, or null when it can. */
    /** The code a sheet's department cell means, or the course's own code. */
    private function departmentCode(string $cell, $fallback)
    {
        $cell = trim($cell);

        if ($cell === '') {
            return $fallback;
        }

        if (ctype_digit($cell)) {
            return (int) $cell;
        }

        $named = Department::whereRaw('upper(department_name) = ?', [mb_strtoupper($cell)])->first();

        return $named !== null ? $named->code : $fallback;
    }

    private function reason(array $row, $courses, $doctors, $departments, $times): ?array
    {
        if (! preg_match('/^\d+$/', $row['student_id'])) {
            return $this->reject('import.reason.student_id', [], 'student_id must be the student number, digits only.');
        }

        if (! isset($courses[mb_strtolower($row['course_name'])])) {
            return $this->reject('import.reason.course', ['course' => $row['course_name']], 'course_name "' . $row['course_name'] . '" is not in the courses table.');
        }

        if ($row['doctor_email'] !== '' && ! isset($doctors[mb_strtolower($row['doctor_email'])])) {
            return $this->reject('import.reason.doctor', ['doctor' => $row['doctor_email']], 'doctor_email "' . $row['doctor_email'] . '" is not on any account.');
        }

        if ($row['doctor_email'] === '') {
            return $this->reject('import.reason.doctor_empty', [], 'doctor_email is empty; every course result is recorded against a doctor.');
        }

        $departmentKey = mb_strtoupper(trim($row['department_code']));

        if ($row['department_code'] !== '' && ! isset($departments[$row['department_code']]) && ! isset($departments[$departmentKey])) {
            return $this->reject('import.reason.department', ['department' => $row['department_code']], 'department_code "' . $row['department_code'] . '" is not a department.');
        }

        if (! in_array($row['exam_type'], ['MCQ', 'essay', 'mix'], true)) {
            return $this->reject('import.reason.exam_type', [], 'exam_type must be MCQ, essay or mix.');
        }

        if (! in_array($row['exam_level'], ['easy', 'medium', 'hard'], true)) {
            return $this->reject('import.reason.exam_level', [], 'exam_level must be easy, medium or hard.');
        }

        if (! isset($times[(int) $row['year'] . '-' . (int) $row['month']])) {
            return $this->reject('import.reason.term', ['year' => $row['year'], 'month' => $row['month']], 'There is no term for ' . $row['year'] . '-' . $row['month'] . ' in the times table.');
        }

        foreach (['year_work', 'final_work'] as $column) {
            if (! is_numeric($row[$column]) || (float) $row[$column] < 0 || (float) $row[$column] > 100) {
                return $this->reject('import.reason.range', ['column' => $column], $column . ' must be a number from 0 to 100.');
            }
        }

        if ($row['attendance_percentage'] === '' || ! is_numeric($row['attendance_percentage'])) {
            return $this->reject('import.reason.attendance_number', [], 'attendance_percentage must be a number.');
        }

        $attendance = (float) $row['attendance_percentage'];
        if ($attendance < 0 || $attendance > 100) {
            return $this->reject('import.reason.attendance_range', [], 'attendance_percentage must be between 0 and 1, or between 0 and 100.');
        }

        return null;
    }

    /** Stored the way the reports read it: a fraction of the sessions. */
    private function attendance(string $value): float
    {
        $number = (float) $value;

        return $number > 1 ? round($number / 100, 4) : round($number, 4);
    }

    /** Record the plan as a batch, so the preview and the refusals can be read back. */
    public function record(string $status, array $plan, ?int $userId): ImportBatch
    {
        $batch = ImportBatch::create([
            'file_name' => $this->fileName,
            'status' => $status,
            'rows_total' => count($plan['rows']) + count($plan['rejections']),
            'rows_accepted' => count($plan['rows']),
            'rows_rejected' => count($plan['rejections']),
            'created_by' => $userId,
        ]);

        foreach ($plan['rows'] as $accepted) {
            ImportRow::create([
                'batch_id' => $batch->id,
                'line' => $accepted['line'],
                'status' => ImportRow::ACCEPTED,
                'payload' => $accepted['row'],
            ]);
        }

        foreach ($plan['rejections'] as $rejected) {
            ImportRow::create([
                'batch_id' => $batch->id,
                'line' => $rejected['line'],
                'status' => ImportRow::REJECTED,
                'reason' => $rejected['reason'],
                'payload' => $rejected['payload'] ?? null,
            ]);
        }

        return $batch;
    }

    /**
     * Write the accepted rows of a recorded batch.
     *
     * One transaction: if anything fails, nothing is written and the batch is
     * marked failed. A row that already exists for that student, course and term
     * is corrected rather than duplicated.
     */
    public function commit(ImportBatch $batch): ImportBatch
    {
        try {
            DB::transaction(function () use ($batch) {
                $batch->rows()->where('status', ImportRow::ACCEPTED)->orderBy('line')->get()->each(function (ImportRow $row) {
                    $data = $row->payload;

                    $student = Student::find($data['student_id']);
                    if ($student === null) {
                        [$first, $last] = $this->splitName($data['student_name'] ?? '');
                        Student::create([
                            'id' => $data['student_id'],
                            'first_name' => $first,
                            'last_name' => $last,
                            'full_name' => trim(($data['student_name'] ?? '') ?: $data['student_id']),
                            'gender' => null,
                            'gpa' => null,
                            'email' => null,
                        ]);
                    }

                    // exams.id is a plain column, not an auto-increment one, and
                    // the table holds nine distinct type/level pairs rather than
                    // one row per student: reuse the pair, or take the next id.
                    $exam = Exam::where('exam_type', $data['exam_type'])
                        ->where('exam_level', $data['exam_level'])
                        ->first();

                    if ($exam === null) {
                        $exam = Exam::create([
                            'id' => (int) Exam::max('id') + 1,
                            'exam_type' => $data['exam_type'],
                            'exam_level' => $data['exam_level'],
                        ]);
                    }

                    $course = Course::find($data['course_id']);

                    // One student, one course, one term is the row's identity, and
                    // the table carries no id column: Eloquent's updateOrCreate
                    // assumed a primary key called id, so the second time a row was
                    // imported it wrote "where id is null", MySQL refused it with
                    // "Unknown column 'id' in 'WHERE'", the whole transaction rolled
                    // back, and the batch was left failed. The statement below says
                    // the identity itself, so it corrects the row or writes it.
                    DB::table('student_facts')->updateOrInsert(
                        [
                            'student_id' => $data['student_id'],
                            'course_id' => $data['course_id'],
                            'time_id' => $data['time_id'],
                        ],
                        [
                            'department_code' => $this->departmentCode($data['department_code'], $course->department_code),
                            'doctor_id' => $data['doctor_id'],
                            'exam_id' => $exam->id,
                            'ta_id' => $this->taId($data['ta_email'] ?? null),
                            'group_id' => null,
                            'location_id' => null,
                            'ta_score' => null,
                            'doctor_score' => null,
                            'year_work' => $data['year_work'],
                            'final_work' => $data['final_work'],
                            'course_success' => ((float) $data['year_work'] + (float) $data['final_work']) >= 50 ? 1 : 0,
                            'attendance_percentage' => $data['attendance'],
                        ]
                    );
                });

                $batch->update(['status' => ImportBatch::COMMITTED]);
            });
        } catch (\Throwable $error) {
            $batch->update(['status' => ImportBatch::FAILED]);
            throw $error;
        }

        return $batch->fresh();
    }

    private function taId(?string $email): ?int
    {
        if ($email === null || trim($email) === '') {
            return null;
        }

        $ta = \App\Models\TeachingAssistant::where('email', $email)->first();

        return $ta ? $ta->id : null;
    }

    private function splitName(string $name): array
    {
        $parts = preg_split('/\s+/', trim($name)) ?: [];
        $first = $parts[0] ?? '';
        $last = count($parts) > 1 ? implode(' ', array_slice($parts, 1)) : '';

        return [$first, $last];
    }
}
