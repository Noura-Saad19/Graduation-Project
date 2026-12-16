<?php

namespace Tests\Feature;

use App\Models\Doctor;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class CollegeReportTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $dean = Doctor::forceCreate(['name' => 'Dean Test', 'email' => 'dean@example.test', 'role' => 'dean']);
        $this->actingAs($dean, 'doctor');

        DB::table('courses')->insert(['id' => 1, 'name' => 'Algorithms']);
        DB::table('students')->insert([
            ['id' => 1, 'gpa' => 2.5],
            ['id' => 2, 'gpa' => 3.5],
            ['id' => 3, 'gpa' => 4.0],
        ]);
        DB::table('times')->insert([
            ['id' => 1, 'full_time' => '2019-09-01 00:00:00', 'year' => 2019, 'month' => 9],
            ['id' => 2, 'full_time' => '2020-09-01 00:00:00', 'year' => 2020, 'month' => 9],
            ['id' => 3, 'full_time' => '2020-01-01 00:00:00', 'year' => 2020, 'month' => 1],
        ]);
        $course = ['course_id' => 1, 'doctor_id' => $dean->id];
        DB::table('student_facts')->insert([
            $course + ['student_id' => 1, 'time_id' => 1, 'year_work' => 20, 'final_work' => 20],
            $course + ['student_id' => 2, 'time_id' => 1, 'year_work' => 20, 'final_work' => 30],
            $course + ['student_id' => 2, 'time_id' => 2, 'year_work' => 20, 'final_work' => 60],
            $course + ['student_id' => 3, 'time_id' => 3, 'year_work' => 20, 'final_work' => 10],
        ]);
    }

    public function test_average_gpa_uses_september_dates_and_preserves_numeric_years(): void
    {
        $rows = $this->getJson('/api/Dashboard/averageGPA')->assertOk()->assertJsonCount(2, 'chart1')->json('chart1');
        $byYear = array_column($rows, 'StudentGPAs', 'StudentYears');

        $years = array_column($rows, 'StudentYears');
        sort($years);
        $this->assertSame([2019, 2020], $years);
        $this->assertEquals([2019 => 3, 2020 => 3.5], $byYear);
    }

    public function test_failure_chart_groups_september_marks_in_year_order(): void
    {
        $rows = $this->getJson('/api/Dashboard/relationBetSuccessYears')->assertOk()
            ->assertJsonPath('status', 200)->assertJsonCount(2, 'chart1')->json('chart1');
        $this->assertSame([2019, 2020], array_column($rows, 'Years'));
        $this->assertEquals([1, 0], array_column($rows, 'countFailed'));
    }

    public function test_failed_student_summary_counts_marks_below_fifty_per_course(): void
    {
        $this->getJson('/api/Reports/StudentFailed')->assertOk()->assertExactJson([
            'status' => 200,
            'StudentFailed' => [['course_name' => 'Algorithms', 'NoStudentsFailed' => 2]],
        ]);
    }

    public function test_dean_report_averages_grades_per_doctor_course_and_year(): void
    {
        $rows = $this->getJson('/api/Reports/DeanReport')->assertOk()->assertJsonCount(2, 'Doctors')->json('Doctors');
        $this->assertSame(['Dean Test', 'Dean Test'], array_column($rows, 'doctor_name'));
        $this->assertSame(['Algorithms', 'Algorithms'], array_column($rows, 'course_name'));
        $this->assertEquals([2019 => 45, 2020 => 55], array_column($rows, 'AverageOfGrades', 'year'));
    }

    public function test_the_course_list_uses_the_report_course_name_field(): void
    {
        $this->getJson('/api/Reports/getAllCourses')->assertOk()->assertExactJson([
            'status' => 200,
            'Courses' => [['course_name' => 'Algorithms']],
        ]);
    }
}
