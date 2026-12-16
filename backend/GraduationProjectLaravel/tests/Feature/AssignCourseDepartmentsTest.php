<?php

namespace Tests\Feature;

use App\Support\AssignCourseDepartments;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use RuntimeException;
use Tests\TestCase;

/**
 * The department on a course is copied from the fact rows that already name one,
 * never invented. Where the rows disagree, nothing is written and the migration
 * stops: that is a question for a person, not something to resolve by picking
 * the first value.
 */
class AssignCourseDepartmentsTest extends TestCase
{
    use RefreshDatabase;

    private function course($cid, $name = 'Course'): void
    {
        DB::table('courses')->insert(['id' => $cid, 'name' => $name, 'credit_hours' => 3]);
    }

    private function fact($courseId, $deptCode): void
    {
        DB::table('student_facts')->insert([
            'student_id' => 1,
            'course_id' => $courseId,
            'department_code' => $deptCode,
            'doctor_id' => 1,
        ]);
    }

    public function test_a_course_takes_the_department_its_rows_name(): void
    {
        $this->course(5);
        $this->fact(5, 2.0);
        $this->fact(5, 2.0);

        $result = (new AssignCourseDepartments())->run();

        $this->assertSame(1, $result['assigned']);
        $this->assertEquals(2.0, DB::table('courses')->where('id', 5)->value('department_code'));
    }

    public function test_a_course_with_no_rows_is_left_empty(): void
    {
        $this->course(9);

        $result = (new AssignCourseDepartments())->run();

        $this->assertEquals([9], $result['empty']);
        $this->assertNull(DB::table('courses')->where('id', 9)->value('department_code'));
    }

    public function test_courses_in_different_departments_each_get_their_own(): void
    {
        $this->course(1);
        $this->course(2);
        $this->fact(1, 1.0);
        $this->fact(2, 3.0);

        (new AssignCourseDepartments())->run();

        $this->assertEquals(1.0, DB::table('courses')->where('id', 1)->value('department_code'));
        $this->assertEquals(3.0, DB::table('courses')->where('id', 2)->value('department_code'));
    }

    public function test_a_course_whose_rows_disagree_stops_the_run_and_writes_nothing(): void
    {
        $this->course(1);
        $this->course(2);
        $this->fact(1, 1.0);
        $this->fact(2, 1.0);
        $this->fact(2, 3.0);

        try {
            (new AssignCourseDepartments())->run();
            $this->fail('the run should have stopped on a course with two departments');
        } catch (RuntimeException $e) {
            $this->assertStringContainsString('course 2', $e->getMessage());
        }

        // nothing written at all, not even the course that agreed with itself
        $this->assertNull(DB::table('courses')->where('id', 1)->value('department_code'));
        $this->assertNull(DB::table('courses')->where('id', 2)->value('department_code'));
    }
}
