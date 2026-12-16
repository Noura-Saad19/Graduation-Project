<?php

namespace Tests\Feature;

use App\Support\ReportCache;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

/**
 * The QA report's answer, held still while the report is split into layers.
 *
 * The SQL moved into App\Queries\QaReportQuery, the shape of the answer into
 * App\Http\Resources\QaReportResource and the input into
 * App\Http\Requests\QaReportRequest. What must not move is the answer: the same
 * keys at the top level, the same paging arithmetic, and the same forgiveness
 * about a page number that is not a page number.
 */
class QaReportTest extends TestCase
{
    use RefreshDatabase;

    private const PASSWORD = 'secret-password';

    /**
     * Two failing marks in two courses and one pass that must not be counted.
     *
     * Every fact row carries an exam, because the report's join on exams is what
     * decides a row is a mark at all.
     */
    private function seedWarehouse(): void
    {
        DB::table('courses')->insert([
            ['id' => 1, 'name' => 'Algorithms', 'credit_hours' => 3],
            ['id' => 2, 'name' => 'Databases', 'credit_hours' => 4],
        ]);

        DB::table('students')->insert([
            ['id' => 20210001, 'full_name' => 'Aya Hassan'],
            ['id' => 20210002, 'full_name' => 'Omar Fathy'],
            ['id' => 20210003, 'full_name' => 'Nada Kamal'],
        ]);

        DB::table('exams')->insert(['id' => 1, 'exam_level' => 'final', 'exam_type' => 'written']);
        DB::table('times')->insert(['id' => 1, 'year' => 2019, 'month' => 1]);

        $row = ['exam_id' => 1, 'time_id' => 1, 'doctor_id' => 120, 'ta_id' => 1, 'department_code' => 1];

        DB::table('student_facts')->insert([
            // 10 + 20 = 30: failed
            $row + ['student_id' => 20210001, 'course_id' => 1, 'year_work' => 10, 'final_work' => 20],
            // 30 + 30 = 60: passed, so it is not in the report
            $row + ['student_id' => 20210002, 'course_id' => 1, 'year_work' => 30, 'final_work' => 30],
            // 5 + 15 = 20: failed
            $row + ['student_id' => 20210003, 'course_id' => 2, 'year_work' => 5, 'final_work' => 15],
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
            ->createToken('qa-report-test')->plainTextToken;
    }

    private function as(string $token)
    {
        return $this->withHeader('Authorization', 'Bearer '.$token);
    }

    public function test_the_answer_carries_the_keys_it_always_did(): void
    {
        $this->seedWarehouse();
        $token = $this->signIn();

        $response = $this->as($token)->getJson('/api/Reports/QaReport')->assertOk();

        // The whole envelope, so a key that moved or a wrapper that appeared
        // fails here rather than in the page that reads it.
        $this->assertSame(
            ['status', 'Students', 'total', 'page', 'per_page', 'last_page'],
            array_keys($response->json())
        );

        $this->assertSame(200, $response->json('status'));
        $this->assertSame(2, $response->json('total'));
        $this->assertSame(1, $response->json('page'));
        $this->assertSame(50, $response->json('per_page'));
        $this->assertSame(1, $response->json('last_page'));
        $this->assertCount(2, $response->json('Students'));

        // A failing row, field by field: the sum of the two marks, the course,
        // the year and the credit hours.
        $this->assertEquals([
            'full_name' => 'Aya Hassan',
            'final_grade' => 30,
            'course_name' => 'Algorithms',
            'year' => 2019,
            'credit_hours' => 3,
        ], $response->json('Students.0'));
    }

    public function test_the_default_page_stays_the_same_until_the_cache_is_invalidated(): void
    {
        $this->seedWarehouse();
        $token = $this->signIn();
        $url = '/api/Reports/QaReport';
        $first = $this->as($token)->getJson($url)->assertOk()->assertJsonPath('total', 2);

        DB::table('student_facts')->where('student_id', 20210001)->update(['final_work' => 60]);

        $this->as($token)->getJson($url)->assertOk()->assertExactJson($first->json());
        $this->as($token)->getJson($url.'?per_page=1')->assertOk()->assertJsonPath('total', 1);

        ReportCache::flush();

        $this->as($token)->getJson($url)->assertOk()
            ->assertJsonPath('total', 1)
            ->assertJsonPath('Students.0.full_name', 'Nada Kamal');
    }

    public function test_the_page_it_was_asked_for_is_the_page_it_answers(): void
    {
        $this->seedWarehouse();
        $token = $this->signIn();

        $response = $this->as($token)
            ->getJson('/api/Reports/QaReport?page=2&per_page=1')
            ->assertOk();

        $this->assertSame(2, $response->json('total'));
        $this->assertSame(2, $response->json('page'));
        $this->assertSame(1, $response->json('per_page'));
        $this->assertSame(2, $response->json('last_page'));
        $this->assertCount(1, $response->json('Students'));

        // Ordered by course, then by name: the second row is the other course.
        $this->assertSame('Nada Kamal', $response->json('Students.0.full_name'));
        $this->assertSame('Databases', $response->json('Students.0.course_name'));
    }

    public function test_a_page_window_that_makes_no_sense_is_pulled_back_the_way_it_was(): void
    {
        $this->seedWarehouse();
        $token = $this->signIn();

        $cases = [
            // asked for, page, per_page
            ['?per_page=1000', 1, 200],
            ['?per_page=0', 1, 1],
            ['?per_page=-5', 1, 1],
            ['?per_page=abc', 1, 1],
            ['?page=0', 1, 50],
            ['?page=-3', 1, 50],
            ['?page=abc', 1, 50],
            ['', 1, 50],
        ];

        foreach ($cases as [$query, $page, $perPage]) {
            $response = $this->as($token)
                ->getJson('/api/Reports/QaReport'.$query)
                ->assertOk();

            $this->assertSame($page, $response->json('page'), 'page for '.$query);
            $this->assertSame($perPage, $response->json('per_page'), 'per_page for '.$query);
        }
    }

    public function test_a_report_with_no_failing_rows_is_an_empty_page_not_an_error(): void
    {
        // The tables exist and hold nothing.
        $token = $this->signIn();

        $response = $this->as($token)->getJson('/api/Reports/QaReport')->assertOk();

        $this->assertSame(0, $response->json('total'));
        $this->assertSame(1, $response->json('last_page'));
        $this->assertSame([], $response->json('Students'));
    }

    public function test_a_doctor_still_cannot_read_it(): void
    {
        $this->seedWarehouse();
        $token = $this->signIn('doctor@graduation.test', 'doctor');

        $this->as($token)->getJson('/api/Reports/QaReport')->assertStatus(403);
    }

    public function test_it_is_still_behind_the_session_guard(): void
    {
        $this->seedWarehouse();

        $this->getJson('/api/Reports/QaReport')->assertStatus(401);
    }
}
