<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

/**
 * A doctor reads the courses they teach, not any course whose name they know.
 *
 * The reports take a course by name, so before this a doctor could ask for
 * another doctor's course and be answered. qa and dean read any course, and the
 * courses a doctor does teach answer as they did.
 *
 * A course that does not exist is refused to a doctor the same way as one they
 * do not teach: if the two answers differed, the reply would say which course
 * names the college has.
 */
class CourseAccessTest extends TestCase
{
    use RefreshDatabase;

    private const PASSWORD = 'secret-password';

    private const OWN_COURSE = 'Algorithms';

    private const OTHER_COURSE = 'Databases';

    /**
     * Two courses, and one doctor teaching the first of them. The fact row is
     * the teaching: it is what the relation reads.
     */
    private function seedCourses(): void
    {
        DB::table('courses')->insert([
            ['CID' => 1, 'CourseName' => self::OWN_COURSE],
            ['CID' => 2, 'CourseName' => self::OTHER_COURSE],
        ]);

        DB::table('studentfacttables')->insert([
            'StudentID' => 20210001,
            'CourseID' => 1,
            'DoctorID' => 120,
            'TAID' => 1,
            'DeptCode' => 1,
            'YearWork' => 20,
            'FinalWork' => 40,
            'TaScore' => 0.8,
            'DrScore' => 0.9,
            'AttendancePercentage' => 0.75,
        ]);
    }

    private function signIn(string $email, ?string $role = null): string
    {
        $row = [
            'DrID' => 120,
            'DrName' => 'Doctor Test',
            'email' => $email,
            'password' => Hash::make(self::PASSWORD),
        ];

        if ($role !== null) {
            $row['role'] = $role;
        }

        DB::table('doctors')->insert($row);

        return $this->postJson('/api/login', [
            'email' => $email,
            'password' => self::PASSWORD,
        ])->assertOk()->json('token');
    }

    private function as(string $token)
    {
        return $this->withHeader('Authorization', 'Bearer '.$token);
    }

    public function test_a_doctor_reads_the_course_they_teach(): void
    {
        $this->seedCourses();
        $token = $this->signIn('doctor@graduation.test');

        foreach ([
            ['/api/Reports/DoctorReport', 'course'],
            ['/api/Reports/DoctorReport2', 'course'],
            ['/api/Reports/DoctorReport3', 'course'],
            ['/api/Reports/getScoreBySpecificCourse', 'course'],
        ] as [$path, $field]) {
            $this->as($token)->postJson($path, [$field => self::OWN_COURSE])->assertOk();
        }
    }

    public function test_a_doctor_is_refused_another_doctors_course(): void
    {
        $this->seedCourses();
        $token = $this->signIn('doctor@graduation.test');

        foreach ([
            '/api/Reports/DoctorReport',
            '/api/Reports/DoctorReport2',
            '/api/Reports/DoctorReport3',
            '/api/Reports/getScoreBySpecificCourse',
            '/api/Dashboard/studentPerformanceForCourse',
            '/api/Dashboard/TAPerformanceForCourse',
            '/api/Dashboard/attendancePercentageForCourse',
            '/api/Dashboard/relationExamType',
        ] as $path) {
            $field = strpos($path, '/api/Reports/') === 0 ? 'course' : 'course1';

            $this->as($token)
                ->postJson($path, [$field => self::OTHER_COURSE])
                ->assertStatus(403);
        }
    }

    public function test_a_course_that_does_not_exist_answers_like_one_that_is_not_theirs(): void
    {
        $this->seedCourses();
        $token = $this->signIn('doctor@graduation.test');

        $this->as($token)
            ->postJson('/api/Reports/DoctorReport', ['course' => 'No Such Course'])
            ->assertStatus(403);
    }

    public function test_the_qa_account_reads_any_course(): void
    {
        $this->seedCourses();
        $token = $this->signIn('qa.demo@fci-cu.edu.eg', 'qa');

        $this->as($token)
            ->postJson('/api/Reports/DoctorReport', ['course' => self::OTHER_COURSE])
            ->assertOk();

        $this->as($token)
            ->postJson('/api/Dashboard/studentPerformanceForCourse', ['course1' => self::OTHER_COURSE])
            ->assertOk();
    }

    public function test_the_dean_reads_any_course(): void
    {
        $this->seedCourses();
        $token = $this->signIn('dean.demo@fci-cu.edu.eg', 'dean');

        $this->as($token)
            ->postJson('/api/Reports/DoctorReport3', ['course' => self::OTHER_COURSE])
            ->assertOk();
    }

    public function test_a_course_that_does_not_exist_still_answers_qa_with_an_empty_report(): void
    {
        $this->seedCourses();
        $token = $this->signIn('qa.demo@fci-cu.edu.eg', 'qa');

        $this->as($token)
            ->postJson('/api/Reports/DoctorReport', ['course' => 'No Such Course'])
            ->assertOk()
            ->assertJson(['status' => 200, 'data' => []]);
    }
}
