<?php

namespace Tests\Feature;

use App\Models\Doctor;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

/**
 * The cross-tab reads the warehouse through a list, and a doctor reads their own
 * rows.
 *
 * Three things are worth holding still: a key that is not in the list never
 * reaches the query, a doctor's numbers are their own courses rather than the
 * college, and a dimension their rows cannot fill is not offered at all.
 */
class PivotAnalysisTest extends TestCase
{
    use RefreshDatabase;

    private const PASSWORD = 'secret-password';

    protected function seedData(): void
    {
        DB::table('departments')->insert([
            ['code' => 1, 'department_name' => 'CS'],
            ['code' => 2, 'department_name' => 'IS'],
        ]);

        DB::table('courses')->insert([
            ['id' => 1, 'name' => 'Algorithms'],
            ['id' => 2, 'name' => 'Databases'],
        ]);

        DB::table('exams')->insert([
            ['id' => 1, 'exam_type' => 'essay', 'exam_level' => 'easy'],
        ]);

        DB::table('times')->insert([
            ['id' => 1, 'year' => 2023, 'month' => 1],
        ]);

        // Doctor 120 teaches Algorithms; doctor 121 teaches Databases. Two
        // students in each, so the two accounts read different numbers.
        foreach ([[20210001, 1, 120, 1, 20, 40], [20210002, 1, 120, 2, 30, 50],
                  [20210003, 2, 121, 1, 10, 20], [20210004, 2, 121, 2, 15, 25]] as [$student, $course, $doctor, $department, $yearWork, $finalWork]) {
            DB::table('student_facts')->insert([
                'student_id' => $student,
                'course_id' => $course,
                'doctor_id' => $doctor,
                'department_code' => $department,
                'exam_id' => 1,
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
    }

    private function signIn(string $email, string $role): Doctor
    {
        DB::table('doctors')->insert([
            'id' => $role === 'doctor' && str_contains($email, 'one') ? 120 : 121,
            'name' => 'Doctor ' . $email,
            'email' => $email,
            'password' => Hash::make(self::PASSWORD),
            'role' => $role,
        ]);

        return Doctor::where('email', $email)->firstOrFail();
    }

    public function test_the_offered_dimensions_and_measures_come_from_the_list(): void
    {
        $this->seedData();
        $qa = $this->signIn('qa@graduation.test', 'qa');

        $answer = $this->actingAs($qa, 'doctor')->getJson('/api/Analysis/options')->assertOk()->json();

        $this->assertFalse($answer['scoped']);
        $this->assertContains('department', array_column($answer['dimensions'], 'key'));
        $this->assertContains('average_final_mark', array_column($answer['measures'], 'key'));
    }

    public function test_a_key_that_is_not_in_the_list_is_refused(): void
    {
        $this->seedData();
        $qa = $this->signIn('qa@graduation.test', 'qa');

        $this->actingAs($qa, 'doctor')->postJson('/api/Analysis/pivot', [
            'row' => 'department; drop table student_facts',
            'column' => 'course',
            'measure' => 'average_final_mark',
        ])->assertStatus(422);

        $this->actingAs($qa, 'doctor')->postJson('/api/Analysis/pivot', [
            'row' => 'department',
            'column' => 'department',
            'measure' => 'average_final_mark',
        ])->assertStatus(422);
    }

    public function test_a_cross_tab_carries_cells_totals_and_the_rows_behind_them(): void
    {
        $this->seedData();
        $qa = $this->signIn('qa@graduation.test', 'qa');

        $pivot = $this->actingAs($qa, 'doctor')->postJson('/api/Analysis/pivot', [
            'row' => 'course',
            'column' => 'department',
            'measure' => 'average_final_mark',
        ])->assertOk()->json()['pivot'];

        // Both axes are ordered by the measure, highest first: IS averages 60
        // across its two rows and CS 45, so IS comes first.
        $this->assertSame(['Algorithms', 'Databases'], $pivot['rows']);
        $this->assertSame(['IS', 'CS'], $pivot['columns']);
        $this->assertSame(4, $pivot['records']);
        $this->assertSame(4, $pivot['grand_total']['records']);

        // Algorithms, CS: student 20210001 with 20 + 40.
        $this->assertEquals(60.0, $pivot['cells']['Algorithms']['CS']['value']);
        $this->assertSame(1, $pivot['cells']['Algorithms']['CS']['records']);
    }

    public function test_a_doctor_reads_their_own_rows_only(): void
    {
        $this->seedData();
        $doctor = $this->signIn('doctor-one@graduation.test', 'doctor');

        $pivot = $this->actingAs($doctor, 'doctor')->postJson('/api/Analysis/pivot', [
            'row' => 'course',
            'column' => 'department',
            'measure' => 'student_count',
        ])->assertOk()->json()['pivot'];

        $this->assertSame(['Algorithms'], $pivot['rows']);
        $this->assertSame(2, $pivot['records']);
    }

    public function test_a_dimension_a_doctor_cannot_fill_is_not_offered(): void
    {
        $this->seedData();
        $doctor = $this->signIn('doctor-one@graduation.test', 'doctor');

        $answer = $this->actingAs($doctor, 'doctor')->getJson('/api/Analysis/options')->assertOk()->json();

        $keys = array_column($answer['dimensions'], 'key');

        $this->assertTrue($answer['scoped']);
        $this->assertContains('course', $keys);
        // No group or location is recorded on any row, so both would answer with
        // one empty bucket.
        $this->assertNotContains('group', $keys);
        $this->assertNotContains('location', $keys);
    }
}
