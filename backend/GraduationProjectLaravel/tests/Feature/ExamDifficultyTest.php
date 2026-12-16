<?php

namespace Tests\Feature;

use App\Models\Doctor;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

/**
 * The difficulty page says which kinds of exam end in lower marks, and says how
 * far apart they actually are.
 *
 * The data here is built so one kind of exam is clearly harder than another, so
 * the ordering can be asserted; the page's own warning about a small spread is
 * asserted with a case where the two kinds are a mark apart.
 */
class ExamDifficultyTest extends TestCase
{
    use RefreshDatabase;

    private const PASSWORD = 'secret-password';

    private function seedData(): void
    {
        DB::table('exams')->insert([
            ['id' => 1, 'exam_type' => 'essay', 'exam_level' => 'hard'],
            ['id' => 2, 'exam_type' => 'MCQ', 'exam_level' => 'easy'],
        ]);

        $rows = [
            // student, doctor, exam, year_work, final_work
            [20210001, 120, 1, 10, 10],   // essay/hard, fails
            [20210002, 120, 1, 20, 15],   // essay/hard, fails
            [20210003, 121, 2, 40, 30],   // MCQ/easy, passes
            [20210004, 121, 2, 35, 35],   // MCQ/easy, passes
        ];

        foreach ($rows as [$student, $doctor, $exam, $yearWork, $finalWork]) {
            DB::table('student_facts')->insert([
                'student_id' => $student,
                'course_id' => 1,
                'doctor_id' => $doctor,
                'exam_id' => $exam,
                'year_work' => $yearWork,
                'final_work' => $finalWork,
                'course_success' => ($yearWork + $finalWork) >= 50 ? 1 : 0,
                'attendance_percentage' => 0.8,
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

    public function test_each_kind_of_exam_carries_its_marks_and_its_count(): void
    {
        $this->seedData();
        $qa = $this->signIn('qa@graduation.test', 'qa', 900);

        $answer = $this->actingAs($qa, 'doctor')->getJson('/api/Analysis/exam-difficulty')->assertOk()->json();

        // Lowest average first: the page is about what is hard.
        $this->assertSame('essay', $answer['kinds'][0]['exam_type']);
        $this->assertSame('hard', $answer['kinds'][0]['exam_level']);
        $this->assertSame(2, $answer['kinds'][0]['students']);
        $this->assertEquals(27.5, $answer['kinds'][0]['average_mark']);
        $this->assertEquals(0.0, $answer['kinds'][0]['pass_rate']);

        $this->assertSame('MCQ', $answer['kinds'][1]['exam_type']);
        $this->assertEquals(70.0, $answer['kinds'][1]['average_mark']);
        $this->assertEquals(100.0, $answer['kinds'][1]['pass_rate']);
    }

    public function test_the_spread_is_reported_so_a_small_one_can_be_called_small(): void
    {
        $this->seedData();
        $qa = $this->signIn('qa@graduation.test', 'qa', 900);

        $answer = $this->actingAs($qa, 'doctor')->getJson('/api/Analysis/exam-difficulty')->assertOk()->json();

        $this->assertEquals(42.5, $answer['spread']);
        $this->assertEquals(48.75, $answer['college']['average_mark']);
        $this->assertSame(4, $answer['college']['students']);
        $this->assertTrue($answer['kinds'][0]['thin_evidence']);
    }

    public function test_a_doctor_reads_only_their_own_rows(): void
    {
        $this->seedData();
        $doctor = $this->signIn('doctor-two@graduation.test', 'doctor', 121);

        $answer = $this->actingAs($doctor, 'doctor')->getJson('/api/Analysis/exam-difficulty')->assertOk()->json();

        $this->assertCount(1, $answer['kinds']);
        $this->assertSame('MCQ', $answer['kinds'][0]['exam_type']);
        $this->assertSame(2, $answer['college']['students']);
        $this->assertTrue($answer['scoped']);
    }
}
