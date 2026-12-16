<?php

namespace App\Http\Controllers\Analysis;

use App\Http\Controllers\Controller;
use App\Models\Doctor;
use App\Support\Roles;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

/**
 * How hard each kind of exam turned out to be.
 *
 * The warehouse records, for every student and course, which kind of exam the
 * course ended with (its type and its level) and the mark the student earned.
 * That is enough to say which kinds of exam end in lower marks. It is not enough
 * to say why: there is no per-question data anywhere in this warehouse, so
 * nothing here can point at a question. The page says so rather than letting a
 * reader assume the analysis goes deeper than it does.
 *
 * A kind of exam is only worth a row when enough students sat it, so the count
 * travels with every figure and a row below the threshold is marked as thin
 * evidence rather than being dropped or quietly averaged in.
 */
class ExamDifficultyController extends Controller
{
    /** Below this many students, a row is shown but marked as thin. */
    private const THIN_EVIDENCE = 200;

    public function index(Request $request)
    {
        $query = DB::table('student_facts')
            ->join('exams', 'exams.id', '=', 'student_facts.exam_id')
            ->selectRaw(
                'exams.exam_type as exam_type, exams.exam_level as exam_level,'
                . ' count(*) as students,'
                . ' round(avg(student_facts.year_work + student_facts.final_work), 2) as average_mark,'
                . ' round(avg(student_facts.course_success) * 100, 1) as pass_rate,'
                . ' round(avg(student_facts.attendance_percentage) * 100, 1) as average_attendance'
            )
            ->groupBy('exams.exam_type', 'exams.exam_level');

        $this->scope($query, $request->user());

        $rows = $query->get();

        $overall = DB::table('student_facts')
            ->selectRaw(
                'round(avg(student_facts.year_work + student_facts.final_work), 2) as average_mark,'
                . ' round(avg(student_facts.course_success) * 100, 1) as pass_rate,'
                . ' count(*) as students'
            );

        $this->scope($overall, $request->user());
        $college = $overall->first();

        $kinds = $rows->map(fn ($row) => [
            'exam_type' => $row->exam_type,
            'exam_level' => $row->exam_level,
            'students' => (int) $row->students,
            'average_mark' => (float) $row->average_mark,
            'pass_rate' => (float) $row->pass_rate,
            'average_attendance' => (float) $row->average_attendance,
            'against_the_average' => $college === null
                ? 0.0
                : round((float) $row->average_mark - (float) $college->average_mark, 2),
            'thin_evidence' => (int) $row->students < self::THIN_EVIDENCE,
        ])->sortBy([
            // The lowest marks first: the page is about what is hard, and a
            // table sorted the other way buries the answer at the bottom.
            ['average_mark', 'asc'],
            ['exam_type', 'asc'],
        ])->values();

        // How far apart the kinds actually are. On this warehouse they are about
        // a mark apart, and a reader who sees nine rows and one bar length should
        // be told that rather than left to infer a finding from a rounding error.
        $marks = $kinds->pluck('average_mark');
        $spread = $marks->isEmpty() ? 0.0 : round($marks->max() - $marks->min(), 2);

        return response()->json([
            'status' => 200,
            'spread' => $spread,
            'college' => [
                'students' => (int) ($college->students ?? 0),
                'average_mark' => (float) ($college->average_mark ?? 0),
                'pass_rate' => (float) ($college->pass_rate ?? 0),
            ],
            'thin_evidence_below' => self::THIN_EVIDENCE,
            'kinds' => $kinds,
            'scoped' => $request->user()->roleName() === Roles::DOCTOR,
        ]);
    }

    /** A doctor reads their own rows; qa and dean read the college. */
    private function scope($query, $user): void
    {
        if ($user instanceof Doctor && $user->roleName() === Roles::DOCTOR) {
            $query->where('student_facts.doctor_id', $user->id);
        }
    }
}
