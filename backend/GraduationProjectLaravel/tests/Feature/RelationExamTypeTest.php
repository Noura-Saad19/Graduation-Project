<?php

namespace Tests\Feature;

use App\Models\Doctor;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

/**
 * The exam-type chart answers two questions: how many results a course has for
 * a kind of exam, and what the student's final mark was. The count used to be
 * sent under the name avgFinalWork, which is how the legacy dashboard chart came
 * to plot 521 students as if it were a mark out of 100.
 *
 * It used to answer neither. The query kept only rows whose exam part was above
 * 18 and averaged that part alone, so Math-6 reported 384 results instead of 521
 * and an average of 39.7 instead of 62.18 - the number a committee reads.
 *
 * The first test pins the real warehouse, which the repository ships; the second
 * holds the shape with a small fixture, including a row the old filter dropped.
 */
class RelationExamTypeTest extends TestCase
{
    use RefreshDatabase;

    private const PASSWORD = 'secret-password';

    private function signIn(string $role = 'qa'): Doctor
    {
        DB::table('doctors')->insert([
            'id' => 900,
            'name' => 'Account ' . $role,
            'email' => $role . '@example.test',
            'password' => Hash::make(self::PASSWORD),
            'role' => $role,
        ]);

        return Doctor::where('email', $role . '@example.test')->firstOrFail();
    }

    private function chart(Doctor $doctor, string $course): array
    {
        return $this->actingAs($doctor, 'doctor')
            ->postJson('/api/Dashboard/relationExamType', ['course1' => $course])
            ->assertOk()
            ->json('chart1');
    }

    public function test_the_bundled_warehouse_reports_every_result_and_the_final_mark(): void
    {
        Artisan::call('warehouse:import', [
            '--path' => base_path('database/warehouse/warehouse.ndjson.gz'),
        ]);

        $doctor = $this->signIn();

        // 521 results, and the mark is coursework plus exam: 62.18.
        $math = $this->chart($doctor, 'Math-6');
        $this->assertCount(1, $math);
        $this->assertSame('essay', $math[0]['exam_type']);
        $this->assertSame(521, (int) $math[0]['students']);
        $this->assertSame(62.2, (float) $math[0]['avgFinalMark']);

        // The warehouse this repository ships has 532 Algorithms-4 results
        // averaging 62.91. A deployment holding a slightly different dataset
        // reported 535 and 62.72, so the count is asserted against the shipped
        // file rather than against that deployment.
        $algorithms = $this->chart($doctor, 'Algorithms-4');
        $this->assertCount(1, $algorithms);
        $this->assertSame(532, (int) $algorithms[0]['students']);
        $this->assertSame(62.9, (float) $algorithms[0]['avgFinalMark']);
    }

    public function test_a_low_exam_mark_still_counts_and_the_average_is_the_final_mark(): void
    {
        DB::table('courses')->insert([
            ['id' => 1, 'name' => 'Math-6'],
            ['id' => 2, 'name' => 'Databases'],
        ]);

        DB::table('exams')->insert([
            ['id' => 1, 'exam_type' => 'essay', 'exam_level' => 'easy'],
            ['id' => 2, 'exam_type' => 'MCQ', 'exam_level' => 'easy'],
        ]);

        DB::table('times')->insert([['id' => 1, 'year' => 2023, 'month' => 1]]);

        // Two results in Math-6: one with a final exam part of 5, which the old
        // query threw away, and one with 25. Final marks are 35 and 75, so the
        // average is 55, and the count is 2, not 1.
        foreach ([[20210001, 1, 1, 30, 5], [20210002, 1, 1, 50, 25]] as [$student, $course, $exam, $yearWork, $finalWork]) {
            DB::table('student_facts')->insert([
                'student_id' => $student,
                'course_id' => $course,
                'doctor_id' => 900,
                'department_code' => 1,
                'exam_id' => $exam,
                'time_id' => 1,
                'ta_id' => null,
                'group_id' => null,
                'location_id' => null,
                'year_work' => $yearWork,
                'final_work' => $finalWork,
                'ta_score' => 0.8,
                'doctor_score' => 0.9,
                'course_success' => 1,
                'attendance_percentage' => 0.75,
            ]);
        }

        // A different course, a different exam type, so the grouping is held too.
        DB::table('student_facts')->insert([
            'student_id' => 20210003, 'course_id' => 2, 'doctor_id' => 900,
            'department_code' => 1, 'exam_id' => 2, 'time_id' => 1,
            'ta_id' => null, 'group_id' => null, 'location_id' => null,
            'year_work' => 40, 'final_work' => 40, 'ta_score' => 0.8,
            'doctor_score' => 0.9, 'course_success' => 1, 'attendance_percentage' => 0.75,
        ]);

        $chart = $this->chart($this->signIn(), 'Math-6');

        $this->assertCount(1, $chart);
        $this->assertSame('essay', $chart[0]['exam_type']);
        $this->assertSame(2, (int) $chart[0]['students']);
        $this->assertSame(55.0, (float) $chart[0]['avgFinalMark']);
    }
}
