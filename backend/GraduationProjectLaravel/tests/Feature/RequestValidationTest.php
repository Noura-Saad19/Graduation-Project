<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

/**
 * The endpoints that read a value out of the request check that it is there.
 *
 * Nine of them did not: a report was handed a course name and looked it up
 * without asking whether the request carried one, so a request without it
 * reached the database as null. These tests hold the checks that replaced
 * that, and the answers that did work are unchanged.
 */
class RequestValidationTest extends TestCase
{
    use RefreshDatabase;

    private const PASSWORD = 'secret-password';

    private const COURSE = 'Algorithms';

    private function seedCourse(): void
    {
        DB::table('courses')->insert(['id' => 1, 'name' => self::COURSE]);

        DB::table('student_facts')->insert([
            'student_id' => 20210001,
            'course_id' => 1,
            'doctor_id' => 120,
            'ta_id' => 1,
            'department_code' => 1,
            'year_work' => 20,
            'final_work' => 40,
            'ta_score' => 0.8,
            'doctor_score' => 0.9,
            'attendance_percentage' => 0.75,
        ]);
    }

    private function signIn(string $email = 'qa.demo@fci-cu.edu.eg', string $role = 'qa'): string
    {
        DB::table('doctors')->insert([
            'id' => 120,
            'name' => 'Quality Office',
            'email' => $email,
            'password' => Hash::make(self::PASSWORD),
            'role' => $role,
        ]);

        // The sign-in itself now hands back a session cookie, so the answer is
        // checked for what it is and the bearer token these tests carry is
        // minted directly, the way a script would ask for one.
        $this->postJson('/api/login', [
            'email' => $email,
            'password' => self::PASSWORD,
        ])->assertOk();

        return \App\Models\Doctor::where('email', $email)->firstOrFail()
            ->createToken('request-validation-test')->plainTextToken;
    }

    private function as(string $token)
    {
        return $this->withHeader('Authorization', 'Bearer '.$token);
    }

    /**
     * The reports and the charts, and the field each one reads.
     */
    private function endpoints(): array
    {
        return [
            ['/api/Reports/getScoreBySpecificCourse', 'course'],
            ['/api/Reports/DoctorReport', 'course'],
            ['/api/Reports/DoctorReport2', 'course'],
            ['/api/Reports/DoctorReport3', 'course'],
            ['/api/Dashboard/studentPerformanceForCourse', 'course1'],
            ['/api/Dashboard/TAPerformanceForCourse', 'course1'],
            ['/api/Dashboard/attendancePercentageForCourse', 'course1'],
            ['/api/Dashboard/relationExamType', 'course1'],
        ];
    }

    public function test_a_report_without_a_course_is_refused_before_it_is_looked_up(): void
    {
        $this->seedCourse();
        $token = $this->signIn();

        foreach ($this->endpoints() as [$path, $field]) {
            $this->as($token)
                ->postJson($path, [])
                ->assertStatus(422)
                ->assertJsonValidationErrors($field);
        }
    }

    public function test_a_course_that_is_not_text_is_refused(): void
    {
        $this->seedCourse();
        $token = $this->signIn();

        foreach ($this->endpoints() as [$path, $field]) {
            $this->as($token)
                ->postJson($path, [$field => ['Algorithms', 'Databases']])
                ->assertStatus(422)
                ->assertJsonValidationErrors($field);
        }
    }

    public function test_the_answers_that_worked_are_unchanged(): void
    {
        $this->seedCourse();
        $token = $this->signIn();

        $this->as($token)
            ->postJson('/api/Reports/DoctorReport', ['course' => self::COURSE])
            ->assertOk()
            ->assertJsonStructure(['status', 'data']);

        $this->as($token)
            ->postJson('/api/Dashboard/studentPerformanceForCourse', ['course1' => self::COURSE])
            ->assertOk()
            ->assertJsonStructure(['status', 'Studentper']);
    }

    public function test_a_sign_in_without_an_address_or_a_password_is_refused(): void
    {
        $this->postJson('/api/login', [])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['email', 'password']);
    }

    public function test_a_sign_in_that_carries_both_fields_is_answered_as_before(): void
    {
        $this->signIn();

        $this->postJson('/api/login', [
            'email' => 'qa.demo@fci-cu.edu.eg',
            'password' => self::PASSWORD,
        ])
            ->assertOk()
            ->assertJsonStructure(['status', 'user', 'Department', 'courses']);
    }
}
