<?php

namespace Tests\Feature;

use App\Models\Doctor;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

/**
 * A report leaves the application as a file.
 *
 * Two things matter here and nothing else does: the file holds the same rows the
 * page holds, and it is handed to the same people. A CSV that Excel opens with
 * the Arabic intact, a page laid out for paper, a doctor refused the college
 * reports, and a year the warehouse does not cover answered as missing rather
 * than as an empty file.
 */
class ReportExportTest extends TestCase
{
    use RefreshDatabase;

    private const PASSWORD = 'secret-password';

    private function seedReport(): void
    {
        DB::table('courses')->insert([
            ['id' => 1, 'name' => 'Algorithms', 'credit_hours' => 3],
            ['id' => 2, 'name' => 'Databases', 'credit_hours' => 3],
        ]);

        DB::table('departments')->insert(['code' => 1, 'department_name' => 'IS']);

        DB::table('times')->insert(['id' => 1, 'year' => 2019, 'month' => 5]);

        DB::table('students')->insert([
            ['id' => 20210001, 'full_name' => 'Ahmed Nabil'],
            ['id' => 20210002, 'full_name' => 'Mona Adel'],
        ]);

        DB::table('exams')->insert(['id' => 1, 'exam_level' => 1, 'exam_type' => 'final']);

        // One failing mark and one pass, so the QA report has a row and the
        // pass line is what puts it there.
        DB::table('student_facts')->insert([
            ['student_id' => 20210001, 'course_id' => 1, 'doctor_id' => 120, 'ta_id' => 1,
                'exam_id' => 1, 'time_id' => 1, 'department_code' => 1,
                'year_work' => 20, 'final_work' => 20, 'ta_score' => 0.8, 'doctor_score' => 0.9],
            ['student_id' => 20210002, 'course_id' => 1, 'doctor_id' => 120, 'ta_id' => 1,
                'exam_id' => 1, 'time_id' => 1, 'department_code' => 1,
                'year_work' => 30, 'final_work' => 40, 'ta_score' => 0.8, 'doctor_score' => 0.9],
        ]);
    }

    private function signIn(string $email, string $role): Doctor
    {
        DB::table('doctors')->insert([
            'id' => 120,
            'name' => 'Doctor Test',
            'email' => $email,
            'password' => Hash::make(self::PASSWORD),
            'role' => $role,
        ]);

        return Doctor::where('email', $email)->firstOrFail();
    }

    public function test_the_qa_report_leaves_as_a_csv_a_spreadsheet_can_open(): void
    {
        $this->seedReport();
        $qa = $this->signIn('qa.demo@fci-cu.edu.eg', 'qa');

        $response = $this->actingAs($qa, 'doctor')->get('/api/Reports/qa/export.csv');

        $response->assertOk();
        $this->assertStringContainsString('text/csv', $response->headers->get('Content-Type'));
        $this->assertStringContainsString('attachment', $response->headers->get('Content-Disposition'));

        $body = $response->streamedContent();

        // Excel reads a CSV in the machine's encoding unless the file says
        // otherwise, so the first three bytes are the mark that says UTF-8.
        $this->assertSame("\xEF\xBB\xBF", substr($body, 0, 3));

        $lines = array_values(array_filter(explode("\n", substr($body, 3))));
        // fputcsv quotes a field that holds a space, which is what a reader of
        // the raw file sees; the labels are what matter.
        foreach (['Student', 'Course', 'Mark', 'Credit hours', 'Year'] as $label) {
            $this->assertStringContainsString($label, $lines[0]);
        }
        $this->assertStringContainsString('Ahmed Nabil', $body);
        // The student who passed is not in this report.
        $this->assertStringNotContainsString('Mona Adel', $body);
    }

    public function test_a_year_report_leaves_as_a_csv(): void
    {
        $this->seedReport();
        $qa = $this->signIn('qa.demo@fci-cu.edu.eg', 'qa');

        $body = $this->actingAs($qa, 'doctor')
            ->get('/api/Reports/year/2019/export.csv')
            ->assertOk()
            ->streamedContent();

        foreach (['Course', 'Student performance', 'Teaching assistant', 'Doctor', 'Year'] as $label) {
            $this->assertStringContainsString($label, $body);
        }
        $this->assertStringContainsString('Algorithms', $body);
    }

    public function test_a_year_the_warehouse_does_not_cover_is_not_a_file(): void
    {
        $this->seedReport();
        $qa = $this->signIn('qa.demo@fci-cu.edu.eg', 'qa');

        $this->actingAs($qa, 'doctor')->get('/api/Reports/year/2023/export.csv')->assertNotFound();
        $this->actingAs($qa, 'doctor')->get('/api/Reports/year/2023/print')->assertNotFound();
    }

    public function test_a_doctor_is_refused_the_college_export(): void
    {
        $this->seedReport();
        $doctor = $this->signIn('doctor@graduation.test', 'doctor');

        $this->actingAs($doctor, 'doctor')->get('/api/Reports/qa/export.csv')->assertForbidden();
        $this->actingAs($doctor, 'doctor')->get('/api/Reports/dean/print')->assertForbidden();
    }

    public function test_a_signed_out_reader_gets_nothing(): void
    {
        $this->seedReport();

        $this->get('/api/Reports/qa/export.csv')->assertUnauthorized();
        $this->get('/api/Reports/year/2019/print')->assertUnauthorized();
    }

    public function test_a_report_leaves_as_a_workbook(): void
    {
        $this->seedReport();
        $qa = $this->signIn('qa.demo@fci-cu.edu.eg', 'qa');

        $response = $this->actingAs($qa, 'doctor')->get('/api/Reports/year/2019/export.xlsx');

        $response->assertOk();
        $this->assertStringContainsString('spreadsheetml', $response->headers->get('Content-Type'));

        // An .xlsx is a zip, so the file starts with its signature and the rows
        // are inside it rather than in the bytes as plain text.
        $body = $response->streamedContent();
        $this->assertSame('PK', substr($body, 0, 2));

        $path = tempnam(sys_get_temp_dir(), 'xlsx');
        file_put_contents($path, $body);

        $zip = new \ZipArchive();
        $this->assertTrue($zip->open($path) === true);
        $strings = $zip->getFromName('xl/sharedStrings.xml');
        $zip->close();
        unlink($path);

        $this->assertStringContainsString('Algorithms', (string) $strings);
        $this->assertStringContainsString('Student performance', (string) $strings);
    }

    public function test_a_report_leaves_as_a_pdf_the_server_made(): void
    {
        $this->seedReport();
        $qa = $this->signIn('qa.demo@fci-cu.edu.eg', 'qa');

        foreach (['en', 'ar'] as $locale) {
            $response = $this->actingAs($qa, 'doctor')->get('/api/Reports/year/2019/export.pdf?lang='.$locale);

            $response->assertOk();
            $this->assertSame('application/pdf', $response->headers->get('Content-Type'));
            $this->assertSame('%PDF', substr($response->getContent(), 0, 4));
        }
    }

    public function test_a_doctor_is_refused_the_workbook_and_the_pdf_too(): void
    {
        $this->seedReport();
        $doctor = $this->signIn('doctor@graduation.test', 'doctor');

        $this->actingAs($doctor, 'doctor')->get('/api/Reports/qa/export.xlsx')->assertForbidden();
        $this->actingAs($doctor, 'doctor')->get('/api/Reports/qa/export.pdf')->assertForbidden();
    }

    public function test_the_print_page_carries_the_rows_and_a_table(): void
    {
        $this->seedReport();
        $qa = $this->signIn('qa.demo@fci-cu.edu.eg', 'qa');

        $response = $this->actingAs($qa, 'doctor')->get('/api/Reports/year/2019/print');

        $response->assertOk();
        $response->assertSee('Performance in 2019');
        $response->assertSee('<table>', false);
        $response->assertSee('Algorithms');
        // The page is for paper: the print rule has to be in it.
        $response->assertSee('@media print', false);
    }
}
