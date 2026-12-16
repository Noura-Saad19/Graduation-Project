<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

/**
 * A token is not enough: what the account may reach is decided on the server.
 *
 * The page used to decide. It compared the signed-in address against two demo
 * addresses and drew the QA dashboard or the dean's, and the API answered any
 * report's address to anyone holding any doctor's token, because it never
 * looked at who was asking.
 */
class RoleAccessTest extends TestCase
{
    use RefreshDatabase;

    private const PASSWORD = 'secret-password';

    /**
     * One doctor row, written the way the warehouse data arrives, and the row
     * the test acts as on the doctor guard: the session is what the SPA
     * carries, so the doctor guard is what the role routes read.
     */
    private function signIn(string $email, ?string $role = null): \App\Models\Doctor
    {
        $row = [
            'id' => 120 + DB::table('doctors')->count(),
            'name' => 'Doctor Test',
            'email' => $email,
            'password' => Hash::make(self::PASSWORD),
        ];

        if ($role !== null) {
            $row['role'] = $role;
        }

        DB::table('doctors')->insert($row);

        return \App\Models\Doctor::where('email', $email)->firstOrFail();
    }

    private function as(\App\Models\Doctor $doctor)
    {
        return $this->actingAs($doctor, 'doctor');
    }

    public function test_a_doctor_cannot_read_the_qa_report(): void
    {
        $doctor = $this->signIn('doctor@graduation.test');

        $this->as($doctor)->getJson('/api/Reports/QaReport')->assertStatus(403);
    }

    public function test_a_doctor_cannot_read_the_college_reports_or_dashboards(): void
    {
        $doctor = $this->signIn('doctor@graduation.test');

        foreach ([
            '/api/Reports/DeanReport',
            '/api/Reports/year/2017',
            '/api/Reports/average-year/2019',
            '/api/Reports/failed-students/2019',
            '/api/Dashboard/getStudentsCount',
            '/api/Dashboard/averageGPA',
        ] as $path) {
            $this->as($doctor)->getJson($path)->assertStatus(403);
        }
    }

    public function test_a_doctor_still_reaches_the_course_endpoints(): void
    {
        $doctor = $this->signIn('doctor@graduation.test');

        $this->as($doctor)->getJson('/api/Reports/getAllCourses')->assertOk();
    }

    public function test_the_qa_account_reads_the_reports_and_the_dashboards(): void
    {
        $doctor = $this->signIn('qa.demo@fci-cu.edu.eg', 'qa');

        $this->as($doctor)->getJson('/api/Reports/QaReport')->assertOk();
        $this->as($doctor)->getJson('/api/Dashboard/getStudentsCount')->assertOk();
    }

    public function test_the_dean_reads_every_report(): void
    {
        $doctor = $this->signIn('dean.demo@fci-cu.edu.eg', 'dean');

        $this->as($doctor)->getJson('/api/Reports/DeanReport')->assertOk();
        $this->as($doctor)->getJson('/api/Reports/QaReport')->assertOk();
        $this->as($doctor)->getJson('/api/Dashboard/averageGPA')->assertOk();
    }

    public function test_me_answers_with_the_role(): void
    {
        $doctor = $this->signIn('qa.demo@fci-cu.edu.eg', 'qa');

        $this->as($doctor)->getJson('/api/me')
            ->assertOk()
            ->assertJson(['role' => 'qa', 'email' => 'qa.demo@fci-cu.edu.eg']);
    }

    public function test_a_row_written_without_a_role_is_a_doctor(): void
    {
        $doctor = $this->signIn('new.doctor@graduation.test');

        $this->as($doctor)->getJson('/api/me')->assertOk()->assertJson(['role' => 'doctor']);
        $this->as($doctor)->getJson('/api/Reports/QaReport')->assertStatus(403);
    }
}
