<?php

namespace Tests\Feature;

use App\Models\Doctor;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

/**
 * The early-warning headline has to move when the term changes.
 *
 * It used to print the length of a list the API capped at 100, so the quality
 * office saw "100 or more students at risk" for every term while the real
 * numbers were 1,437 and 726, and the one figure that was never shown was the
 * row count. These tests hold the total, the page and the list to each other.
 */
class EarlyWarningTotalsTest extends TestCase
{
    use RefreshDatabase;

    private const PASSWORD = 'secret-password';

    private function seedData(): void
    {
        DB::table('times')->insert([
            ['id' => 1, 'year' => 2023, 'month' => 9],
            ['id' => 2, 'year' => 2023, 'month' => 1],
        ]);

        DB::table('courses')->insert([
            ['id' => 1, 'name' => 'Algorithms'],
            ['id' => 2, 'name' => 'Databases'],
        ]);

        $students = [];
        foreach ([20210001, 20210002, 20210003, 20210004] as $id) {
            $students[] = ['id' => $id, 'first_name' => 'S', 'last_name' => (string) $id, 'full_name' => 'Student ' . $id];
        }
        DB::table('students')->insert($students);

        // Term 1 (September 2023): three students are at risk, one is not.
        // Term 2 (January 2023): only one student is at risk.
        $rows = [
            // term, student, course, year_work, final_work, attendance
            [1, 20210001, 1, 20, 20, 0.40],
            [1, 20210001, 2, 20, 20, 0.40],
            [1, 20210002, 1, 20, 20, 0.20],
            [1, 20210002, 2, 40, 30, 0.30],
            [1, 20210003, 1, 20, 20, 0.30],
            [1, 20210003, 2, 40, 30, 0.40],
            [1, 20210004, 1, 40, 30, 0.90],
            [1, 20210004, 2, 40, 30, 0.90],

            [2, 20210001, 1, 40, 30, 0.90],
            [2, 20210001, 2, 40, 30, 0.90],
            [2, 20210002, 1, 20, 20, 0.90],
            [2, 20210002, 2, 20, 20, 0.90],
            [2, 20210003, 1, 40, 30, 0.90],
            [2, 20210003, 2, 40, 30, 0.90],
            [2, 20210004, 1, 40, 30, 0.90],
            [2, 20210004, 2, 40, 30, 0.90],
        ];

        foreach ($rows as [$term, $student, $course, $yearWork, $finalWork, $attendance]) {
            DB::table('student_facts')->insert([
                'student_id' => $student,
                'course_id' => $course,
                'doctor_id' => 120,
                'department_code' => 1,
                'exam_id' => 1,
                'time_id' => $term,
                'ta_id' => null,
                'group_id' => null,
                'location_id' => null,
                'year_work' => $yearWork,
                'final_work' => $finalWork,
                'ta_score' => 0.8,
                'doctor_score' => 0.9,
                'course_success' => 1,
                'attendance_percentage' => $attendance,
            ]);
        }
    }

    private function signIn(): Doctor
    {
        DB::table('doctors')->insert([
            'id' => 900,
            'name' => 'Quality office',
            'email' => 'qa@example.test',
            'password' => Hash::make(self::PASSWORD),
            'role' => 'qa',
        ]);

        return Doctor::where('email', 'qa@example.test')->firstOrFail();
    }

    private function warning(Doctor $doctor, array $params): array
    {
        return $this->actingAs($doctor, 'doctor')
            ->getJson('/api/Analysis/early-warning?' . http_build_query($params))
            ->assertOk()
            ->json();
    }

    public function test_two_terms_report_two_different_totals(): void
    {
        $this->seedData();
        $doctor = $this->signIn();

        $september = $this->warning($doctor, ['term' => 1]);
        $january = $this->warning($doctor, ['term' => 2]);

        // 3 at risk in September, 1 in January: the headline moves.
        $this->assertSame(3, $september['summary']['students_at_risk']);
        $this->assertSame(1, $january['summary']['students_at_risk']);
        $this->assertNotSame($september['summary']['students_at_risk'], $january['summary']['students_at_risk']);

        // The row count is reported too, and it is the term's own rows.
        $this->assertSame(8, $september['summary']['rows_in_term']);
        $this->assertSame(8, $january['summary']['rows_in_term']);
        $this->assertSame(4, $september['summary']['students_in_term']);
    }

    public function test_the_pages_hold_every_row_the_total_counts(): void
    {
        $this->seedData();
        $doctor = $this->signIn();

        $first = $this->warning($doctor, ['term' => 1, 'limit' => 2]);
        $second = $this->warning($doctor, ['term' => 1, 'limit' => 2, 'page' => 2]);

        // Two pages of two and one: the total is 3 on both, and the list is
        // never longer than the total it claims.
        $this->assertSame(3, $first['summary']['students_at_risk']);
        $this->assertSame(3, $second['summary']['students_at_risk']);
        $this->assertSame(2, $first['summary']['pages']);
        $this->assertSame(2, $first['summary']['shown']);
        $this->assertSame(1, $second['summary']['shown']);
        $this->assertCount(2, $first['students']);
        $this->assertCount(1, $second['students']);
        $this->assertTrue($first['summary']['capped']);

        $ids = array_merge(
            array_column($first['students'], 'student_id'),
            array_column($second['students'], 'student_id')
        );
        $this->assertCount(3, array_unique($ids), 'the two pages name three different students');
    }

    public function test_a_list_that_fits_reports_no_more_than_it_shows(): void
    {
        $this->seedData();
        $doctor = $this->signIn();

        $answer = $this->warning($doctor, ['term' => 2]);

        $this->assertSame(1, $answer['summary']['students_at_risk']);
        $this->assertSame(1, $answer['summary']['shown']);
        $this->assertSame(1, $answer['summary']['pages']);
        $this->assertFalse($answer['summary']['capped']);
    }
}
