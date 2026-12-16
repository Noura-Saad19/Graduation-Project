<?php

namespace Tests\Feature;

use App\Models\Doctor;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

/**
 * The early warning names the students whose term is going wrong in more than
 * one place, and a doctor reads their own rows.
 *
 * Four students in one term: one below the pass mark in both courses, one below
 * it in one with attendance under half, one below it in one with good
 * attendance, and one passing both. Only the first two belong on the list, and
 * a doctor sees only the students in the courses they teach.
 */
class EarlyWarningTest extends TestCase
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

        // The list joins students for the name, so the students have to exist:
        // a fact row with no student row is a row the page cannot name.
        DB::table('students')->insert([
            ['id' => 20210001, 'first_name' => 'A', 'last_name' => 'One', 'full_name' => 'Student One'],
            ['id' => 20210002, 'first_name' => 'B', 'last_name' => 'Two', 'full_name' => 'Student Two'],
            ['id' => 20210003, 'first_name' => 'C', 'last_name' => 'Three', 'full_name' => 'Student Three'],
            ['id' => 20210004, 'first_name' => 'D', 'last_name' => 'Four', 'full_name' => 'Student Four'],
        ]);

        $rows = [
            // student, course, doctor, year_work, final_work, attendance
            [20210001, 1, 120, 20, 20, 0.40],   // failing both, low attendance
            [20210001, 2, 120, 25, 20, 0.45],
            [20210002, 1, 120, 20, 20, 0.20],   // failing one, low attendance
            [20210002, 2, 120, 40, 30, 0.50],
            [20210003, 1, 120, 20, 20, 0.90],   // failing one, attends
            [20210003, 2, 120, 40, 30, 0.90],
            [20210004, 1, 121, 40, 30, 0.90],   // passing both
            [20210004, 2, 121, 40, 30, 0.90],
        ];

        foreach ($rows as [$student, $course, $doctor, $yearWork, $finalWork, $attendance]) {
            DB::table('student_facts')->insert([
                'student_id' => $student,
                'course_id' => $course,
                'doctor_id' => $doctor,
                'time_id' => 1,
                'year_work' => $yearWork,
                'final_work' => $finalWork,
                'attendance_percentage' => $attendance,
                'course_success' => ($yearWork + $finalWork) >= 50 ? 1 : 0,
            ]);
        }
    }

    private function signIn(string $email, string $role, int $id): Doctor
    {
        DB::table('doctors')->insert([
            'id' => $id,
            'name' => 'Doctor ' . $id,
            'email' => $email,
            'password' => Hash::make(self::PASSWORD),
            'role' => $role,
        ]);

        return Doctor::where('email', $email)->firstOrFail();
    }

    public function test_the_list_holds_the_students_failing_in_more_than_one_place(): void
    {
        $this->seedData();
        $qa = $this->signIn('qa@graduation.test', 'qa', 900);

        $answer = $this->actingAs($qa, 'doctor')->getJson('/api/Analysis/early-warning?term=1')->assertOk()->json();

        $ids = array_column($answer['students'], 'student_id');

        $this->assertSame([20210001, 20210002], $ids);
        $this->assertSame(4, $answer['summary']['students_in_term']);
        $this->assertSame(2, $answer['summary']['students_at_risk']);
        $this->assertSame(50, $answer['rules']['pass_mark']);
        $this->assertSame(2, $answer['rules']['failing_courses']);
    }

    public function test_each_row_says_what_caught_it(): void
    {
        $this->seedData();
        $qa = $this->signIn('qa@graduation.test', 'qa', 900);

        $students = $this->actingAs($qa, 'doctor')
            ->getJson('/api/Analysis/early-warning?term=1')
            ->assertOk()
            ->json()['students'];

        $this->assertStringContainsString('below the pass mark in 2 of 2 courses', $students[0]['reasons'][0]);
        $this->assertStringContainsString('attendance 35%', $students[1]['reasons'][0]);
    }

    public function test_a_doctor_sees_only_their_own_courses(): void
    {
        $this->seedData();
        $doctor = $this->signIn('doctor-two@graduation.test', 'doctor', 121);

        $answer = $this->actingAs($doctor, 'doctor')->getJson('/api/Analysis/early-warning?term=1')->assertOk()->json();

        // The only students doctor 121 teaches are passing both courses.
        $this->assertSame([], $answer['students']);
        $this->assertTrue($answer['scoped']);
    }

    public function test_the_default_term_is_the_newest_one(): void
    {
        $this->seedData();
        $qa = $this->signIn('qa@graduation.test', 'qa', 900);

        $answer = $this->actingAs($qa, 'doctor')->getJson('/api/Analysis/early-warning')->assertOk()->json();

        $this->assertSame(1, $answer['term']['id']);
        $this->assertSame('2023 September', $answer['term']['label']);
    }

    public function test_a_term_that_does_not_exist_is_404(): void
    {
        $this->seedData();
        $qa = $this->signIn('qa@graduation.test', 'qa', 900);

        $this->actingAs($qa, 'doctor')->getJson('/api/Analysis/early-warning?term=999')->assertStatus(404);
    }
}
