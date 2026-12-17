<?php

namespace Tests\Feature;

use App\Imports\StudentFactImport;
use App\Models\Course;
use App\Models\Doctor;
use App\Models\ImportBatch;
use App\Models\ImportRow;
use App\Models\StudentFactTable;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PhpOffice\PhpSpreadsheet\Spreadsheet;
use PhpOffice\PhpSpreadsheet\Writer\Xlsx;
use Tests\TestCase;

/**
 * The import has to earn its place in a graduation project: it validates before
 * it writes, it says which lines it refused and why, and it never half-imports.
 */
class ImportTest extends TestCase
{
    use RefreshDatabase;

    private function sheet(array $rows): string
    {
        $spreadsheet = new Spreadsheet();
        $sheet = $spreadsheet->getActiveSheet();
        $sheet->fromArray(StudentFactImport::COLUMNS, null, 'A1');
        $line = 2;

        foreach ($rows as $row) {
            $sheet->fromArray($row, null, 'A' . $line);
            $line++;
        }

        $path = tempnam(sys_get_temp_dir(), 'import') . '.xlsx';
        (new Xlsx($spreadsheet))->save($path);

        return $path;
    }

    private function fixture(): array
    {
        \App\Models\Department::create(['code' => 4, 'department_name' => 'CS']);
        $course = Course::create([
            'id' => 1, 'name' => 'Databases', 'department_code' => 4,
            'credit_hours' => 3, 'is_recorded' => 1,
        ]);
        $doctor = Doctor::create([
            'id' => 1, 'name' => 'Test Doctor', 'email' => 'doctor@example.test',
            'master_degree' => 'Lecturer', 'department_id' => 4,
        ]);
        \DB::table('times')->insert(['id' => 1, 'full_time' => '2023-09-01 00:00:00', 'year' => 2023, 'month' => 9]);

        return [$course, $doctor];
    }

    public function test_a_good_row_is_accepted_and_written_once()
    {
        $this->fixture();
        $path = $this->sheet([
            ['20210471', 'Noura Saad', 'Databases', 'doctor@example.test', '', '4', 'MCQ', 'medium', 2023, 9, 30, 40, 0.62],
        ]);

        $import = new StudentFactImport($path, 'sheet.xlsx');
        $plan = $import->plan();
        $this->assertCount(1, $plan['rows']);
        $this->assertCount(0, $plan['rejections']);

        $batch = $import->record(ImportBatch::PREVIEWED, $plan, null);
        $this->assertSame(0, StudentFactTable::count(), 'the preview must not write');

        $import->commit($batch);
        $this->assertSame(1, StudentFactTable::count());
        $this->assertSame(0.62, (float) StudentFactTable::first()->attendance_percentage);

        // A second commit of the same batch is refused by the controller; the
        // row itself is corrected, not duplicated, if it is written again.
        $second = $import->record(ImportBatch::PREVIEWED, $plan, null);
        $import->commit($second);
        $this->assertSame(1, StudentFactTable::count());
    }

    public function test_bad_rows_are_refused_with_a_reason_and_nothing_is_written()
    {
        $this->fixture();
        $path = $this->sheet([
            ['20210471', 'Noura Saad', 'Databases', 'doctor@example.test', '', '4', 'MCQ', 'medium', 2023, 9, 30, 40, 0.62],
            ['20210472', 'Bad Course', 'Not A Course', 'doctor@example.test', '', '4', 'MCQ', 'medium', 2023, 9, 30, 40, 0.5],
            ['20210473', 'Bad Doctor', 'Databases', 'nobody@example.test', '', '4', 'MCQ', 'medium', 2023, 9, 30, 40, 0.5],
            ['20210474', 'Bad Term', 'Databases', 'doctor@example.test', '', '4', 'MCQ', 'medium', 1999, 1, 30, 40, 0.5],
            ['20210475', 'Bad Mark', 'Databases', 'doctor@example.test', '', '4', 'MCQ', 'medium', 2023, 9, 300, 40, 0.5],
            ['20210471', 'Noura Saad', 'Databases', 'doctor@example.test', '', '4', 'MCQ', 'medium', 2023, 9, 30, 40, 0.62],
        ]);

        $import = new StudentFactImport($path, 'sheet.xlsx');
        $plan = $import->plan();

        $this->assertCount(1, $plan['rows']);
        $this->assertCount(5, $plan['rejections']);

        $reasons = array_column($plan['rejections'], 'reason');
        $this->assertStringContainsString('is not in the courses table', $reasons[0]);
        $this->assertStringContainsString('is not on any account', $reasons[1]);
        $this->assertStringContainsString('no term for 1999-1', $reasons[2]);
        $this->assertStringContainsString('year_work must be a number', $reasons[3]);
        $this->assertStringContainsString('appears again on line 2', $reasons[4]);

        $batch = $import->record(ImportBatch::PREVIEWED, $plan, null);
        $this->assertSame(5, $batch->rows_rejected);
        $this->assertSame(5, ImportRow::where('status', ImportRow::REJECTED)->count());
        $this->assertSame(0, StudentFactTable::count());
    }

    public function test_a_missing_column_refuses_the_whole_sheet()
    {
        $this->fixture();
        $spreadsheet = new Spreadsheet();
        $spreadsheet->getActiveSheet()->fromArray(['student_id', 'course_name'], null, 'A1');
        $path = tempnam(sys_get_temp_dir(), 'import') . '.xlsx';
        (new Xlsx($spreadsheet))->save($path);

        $plan = (new StudentFactImport($path, 'bad.xlsx'))->plan();

        $this->assertCount(0, $plan['rows']);
        $this->assertStringContainsString('The header is missing', $plan['rejections'][0]['reason']);
    }

    public function test_attendance_is_accepted_as_a_percentage_or_a_fraction()
    {
        $this->fixture();
        $path = $this->sheet([
            ['20210471', 'A', 'Databases', 'doctor@example.test', '', '4', 'MCQ', 'medium', 2023, 9, 30, 40, 47],
            ['20210472', 'B', 'Databases', 'doctor@example.test', '', '4', 'MCQ', 'medium', 2023, 9, 30, 40, 0.47],
        ]);

        $plan = (new StudentFactImport($path, 'sheet.xlsx'))->plan();

        $this->assertSame(0.47, $plan['rows'][0]['row']['attendance']);
        $this->assertSame(0.47, $plan['rows'][1]['row']['attendance']);
    }

    /**
     * A refused line carries a key and the values it needs beside the English
     * sentence, so the page can say it in the language it is being read in, and
     * anything else reading the answer still gets a sentence.
     */
    public function test_a_refused_line_carries_a_key_beside_its_sentence(): void
    {
        $this->fixture();

        $qa = Doctor::create([
            'id' => 90, 'name' => 'Quality Office', 'email' => 'qa@example.test',
            'master_degree' => 'Lecturer', 'department_id' => 4,
            'password' => \Hash::make('secret-password'),
        ]);

        // role is deliberately not fillable, so it is written the way the
        // migration writes it.
        \DB::table('doctors')->where('id', 90)->update(['role' => 'qa']);
        $qa->refresh();

        $path = $this->sheet([
            ['12ab', 'Bad Row', 'Databases', 'doctor@example.test', '', '4', 'essay', 'easy', '2023', '9', '10', '10', '50'],
        ]);

        $answer = $this->actingAs($qa, 'doctor')
            ->post('/api/Imports/preview', ['file' => new \Illuminate\Http\UploadedFile($path, 'sheet.xlsx', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', null, true)])
            ->assertOk()
            ->json();

        $rejection = $answer['rejections'][0];

        $this->assertSame('import.reason.student_id', $rejection['reason_key']);
        $this->assertSame([], $rejection['reason_params']);
        $this->assertSame('student_id must be the student number, digits only.', $rejection['reason']);
    }

    public function test_a_department_is_accepted_by_its_code_or_its_name()
    {
        [$course, $doctor] = $this->fixture();
        \App\Models\Department::create(['code' => 3, 'department_name' => 'IT']);

        $path = $this->sheet([
            ['20210481', 'By Number', 'Databases', 'doctor@example.test', '', '3', 'MCQ', 'medium', 2023, 9, 30, 40, 0.62],
            ['20210482', 'By Name', 'Databases', 'doctor@example.test', '', 'IT', 'MCQ', 'medium', 2023, 9, 30, 40, 0.62],
            ['20210483', 'By Lower Case', 'Databases', 'doctor@example.test', '', 'it', 'MCQ', 'medium', 2023, 9, 30, 40, 0.62],
            ['20210484', 'By Course', 'Databases', 'doctor@example.test', '', '', 'MCQ', 'medium', 2023, 9, 30, 40, 0.62],
        ]);

        $import = new StudentFactImport($path, 'sheet.xlsx');
        $plan = $import->plan();

        // None is refused: the code, the name the system displays, and an empty
        // cell that falls back to the course's own department.
        $this->assertCount(0, $plan['rejections']);
        $this->assertCount(4, $plan['rows']);

        $batch = $import->record(ImportBatch::PREVIEWED, $plan, null);
        $import->commit($batch);

        $this->assertSame(3, (int) StudentFactTable::where('student_id', 20210481)->value('department_code'));
        $this->assertSame(3, (int) StudentFactTable::where('student_id', 20210482)->value('department_code'));
        $this->assertSame(3, (int) StudentFactTable::where('student_id', 20210483)->value('department_code'));
        $this->assertSame(4, (int) StudentFactTable::where('student_id', 20210484)->value('department_code'));
    }
}
