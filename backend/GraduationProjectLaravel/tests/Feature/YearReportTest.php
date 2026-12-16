<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

/**
 * The three per-year reports, one address each.
 *
 * Eighteen endpoints answered them - Year2017 to Year2022, AverageYear2017 to
 * AverageYear2022, FailedStudent2017 to FailedStudent2022 - so a new year meant
 * three routes, three methods and a page. The year is a segment of the address
 * now, and the answer names its fields after what they hold instead of after the
 * year, so one page reads every year.
 */
class YearReportTest extends TestCase
{
    use RefreshDatabase;

    private const PASSWORD = 'secret-password';

    private const COURSE = 'Algorithms';

    /**
     * The three addresses, with the year left off the end.
     */
    private const ADDRESSES = [
        '/api/Reports/year/',
        '/api/Reports/average-year/',
        '/api/Reports/failed-students/',
    ];

    /**
     * One course, three years: a student who passed in 2019, one who failed in
     * 2021, and a row in a year the reports do not cover, so a query that
     * forgets its year filter shows up as a wrong count instead of passing.
     */
    private function seedWarehouse(): void
    {
        DB::table('courses')->insert(['id' => 1, 'name' => self::COURSE, 'credit_hours' => 3]);

        DB::table('students')->insert([
            ['id' => 20210001, 'full_name' => 'Aya Hassan'],
            ['id' => 20210002, 'full_name' => 'Omar Fathy'],
            ['id' => 20210003, 'full_name' => 'Nada Kamal'],
        ]);

        DB::table('times')->insert([
            ['id' => 1, 'year' => 2019, 'month' => 1],
            ['id' => 2, 'year' => 2021, 'month' => 1],
            ['id' => 3, 'year' => 2023, 'month' => 1],
        ]);

        $row = [
            'course_id' => 1,
            'doctor_id' => 120,
            'ta_id' => 1,
            'department_code' => 1,
            'exam_id' => 1,
            'group_id' => 1,
            'location_id' => 1,
        ];

        DB::table('student_facts')->insert([
            $row + ['student_id' => 20210001, 'time_id' => 1, 'year_work' => 20, 'final_work' => 40,
                    'ta_score' => 0.75, 'doctor_score' => 0.5],
            $row + ['student_id' => 20210002, 'time_id' => 2, 'year_work' => 10, 'final_work' => 20,
                    'ta_score' => 0.5, 'doctor_score' => 0.25],
            $row + ['student_id' => 20210003, 'time_id' => 3, 'year_work' => 5, 'final_work' => 5,
                    'ta_score' => 0.1, 'doctor_score' => 0.1],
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

        $this->postJson('/api/login', [
            'email' => $email,
            'password' => self::PASSWORD,
        ])->assertOk();

        return \App\Models\Doctor::where('email', $email)->firstOrFail()
            ->createToken('year-report-test')->plainTextToken;
    }

    private function as(string $token)
    {
        return $this->withHeader('Authorization', 'Bearer '.$token);
    }

    /**
     * Every key in the answer, at any depth.
     */
    private function keysOf($value, array &$keys): void
    {
        if (! is_array($value)) {
            return;
        }

        foreach ($value as $key => $item) {
            $keys[] = (string) $key;
            $this->keysOf($item, $keys);
        }
    }

    public function test_the_year_report_answers_for_the_year_in_the_address(): void
    {
        $this->seedWarehouse();
        $token = $this->signIn();

        $response = $this->as($token)->getJson('/api/Reports/year/2019')->assertOk();

        $this->assertSame(200, $response->json('status'));
        $this->assertSame(2019, $response->json('year'));
        $this->assertSame(1, $response->json('total'));
        $this->assertSame(1, $response->json('page'));
        $this->assertSame(50, $response->json('per_page'));
        $this->assertSame(1, $response->json('last_page'));

        // The whole row, so a field that was left behind fails here rather than
        // in the page that reads it.
        $this->assertEquals([
            'course_name' => self::COURSE,
            'year' => 2019,
            'student_performance' => 60,
            'ta_performance' => 75,
            'dr_performance' => 50,
        ], $response->json('rows.0'));

        // The other year is not in this answer, and neither is the year the
        // reports do not cover.
        $this->assertCount(1, $response->json('rows'));
    }

    public function test_the_average_year_report_answers_for_the_year_in_the_address(): void
    {
        $this->seedWarehouse();
        $token = $this->signIn();

        $response = $this->as($token)->getJson('/api/Reports/average-year/2019')->assertOk();

        $this->assertSame(2019, $response->json('year'));
        $this->assertEquals([
            'dr_score' => 50,
            'ta_score' => 75,
            'year' => 2019,
        ], $response->json('totals.0'));
        $this->assertCount(1, $response->json('totals'));
    }

    public function test_the_failed_students_report_answers_for_the_year_in_the_address(): void
    {
        $this->seedWarehouse();
        $token = $this->signIn();

        $response = $this->as($token)->getJson('/api/Reports/failed-students/2021')->assertOk();

        $this->assertSame(2021, $response->json('year'));
        $this->assertSame(1, $response->json('total'));
        $this->assertEquals([
            'full_name' => 'Omar Fathy',
            'final_grade' => 30,
            'course_name' => self::COURSE,
            'year' => 2021,
            'credit_hours' => 3,
        ], $response->json('students.0'));
    }

    public function test_a_year_with_no_rows_is_an_empty_page_not_a_404(): void
    {
        $this->seedWarehouse();
        $token = $this->signIn();

        // 2020 is one of the years the warehouse covers, and it holds nothing
        // here: the year exists, the students do not.
        $this->as($token)->getJson('/api/Reports/year/2020')
            ->assertOk()
            ->assertJsonPath('total', 0)
            ->assertJsonPath('rows', []);

        $this->as($token)->getJson('/api/Reports/failed-students/2020')
            ->assertOk()
            ->assertJsonPath('total', 0)
            ->assertJsonPath('students', []);
    }

    public function test_a_year_the_warehouse_does_not_cover_is_answered_with_404(): void
    {
        $this->seedWarehouse();
        $token = $this->signIn();

        foreach (self::ADDRESSES as $address) {
            foreach (['2016', '2023'] as $year) {
                $this->as($token)->getJson($address.$year)
                    ->assertStatus(404)
                    ->assertJsonPath('status', 404);
            }
        }
    }

    public function test_a_year_that_is_not_a_year_is_answered_with_404(): void
    {
        $this->seedWarehouse();
        $token = $this->signIn();

        foreach (self::ADDRESSES as $address) {
            $this->as($token)->getJson($address.'latest')->assertStatus(404);
        }
    }

    public function test_the_per_year_reports_need_a_signed_in_account(): void
    {
        $this->seedWarehouse();

        foreach (self::ADDRESSES as $address) {
            $this->getJson($address.'2019')->assertStatus(401);
        }
    }

    public function test_a_doctor_cannot_read_the_per_year_reports(): void
    {
        $this->seedWarehouse();
        $token = $this->signIn('doctor@graduation.test', 'doctor');

        foreach (self::ADDRESSES as $address) {
            $this->as($token)->getJson($address.'2019')->assertStatus(403);
        }
    }

    public function test_the_eighteen_year_addresses_are_gone(): void
    {
        $this->seedWarehouse();
        $token = $this->signIn();

        foreach ([
            '/api/Reports/Year2017',
            '/api/Reports/Year2022',
            '/api/Reports/AverageYear2017',
            '/api/Reports/AverageYear2022',
            '/api/Reports/FailedStudent2017',
            '/api/Reports/FailedStudent2022',
        ] as $address) {
            $this->as($token)->getJson($address)->assertStatus(404);
        }
    }

    public function test_no_field_in_the_answers_is_named_after_a_year(): void
    {
        $this->seedWarehouse();
        $token = $this->signIn();

        $keys = [];

        foreach (self::ADDRESSES as $address) {
            $this->keysOf(
                $this->as($token)->getJson($address.'2019')->assertOk()->json(),
                $keys
            );
        }

        $this->assertNotEmpty($keys);

        foreach ($keys as $key) {
            $this->assertDoesNotMatchRegularExpression(
                '/\d{4}/',
                $key,
                'The field "'.$key.'" still carries a year in its name.'
            );
        }
    }
}
