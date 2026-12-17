<?php

namespace App\Http\Controllers\Analysis;

use App\Http\Controllers\Controller;
use App\Models\Doctor;
use App\Support\Roles;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

/**
 * Students whose term is going wrong in more than one course at once.
 *
 * The reports answer one course at a time, which is how a course is taught but
 * not how a student fails: a student below the pass mark in two courses in the
 * same term is a different problem from one who is below it in one. This looks
 * across the courses of a term and names the students whose term is going wrong
 * in more than one place, which is the list a tutor can act on.
 *
 * What it reads is the rows the warehouse already holds for each student and
 * course: how many courses they are enrolled in that term, how many of those are
 * below the pass mark, their average mark and their average attendance. A
 * student is at risk when two or more of their courses are below the pass mark,
 * or when one is and their attendance is under half. The thresholds are named
 * here, once, and the page states them, so a reader can see what caught a name.
 *
 * A doctor reads their own courses, the same rows their reports show, and the
 * students that come back are students in those courses.
 */
class EarlyWarningController extends Controller
{
    /** A mark below this in a course is a fail. */
    private const PASS_MARK = 50;

    /** Attendance under this, as a percentage of the sessions, is a warning. */
    private const LOW_ATTENDANCE = 50;

    /** This many courses below the pass mark make a term go wrong on its own. */
    private const FAILING_COURSES = 2;

    private static function monthName(int $month): string
    {
        $names = [
            1 => 'January', 2 => 'February', 3 => 'March', 4 => 'April',
            5 => 'May', 6 => 'June', 7 => 'July', 8 => 'August',
            9 => 'September', 10 => 'October', 11 => 'November', 12 => 'December',
        ];

        return $names[$month] ?? ('Month ' . $month);
    }

    private static function label($time): string
    {
        return (int) $time->year . ' ' . self::monthName((int) $time->month);
    }

    /** The terms the warehouse has, newest first, and the rule in force. */
    public function terms(Request $request)
    {
        $terms = DB::table('times')
            ->select('id', 'year', 'month')
            ->orderByDesc('year')
            ->orderByDesc('month')
            ->get()
            ->map(fn ($time) => ['id' => (int) $time->id, 'label' => self::label($time)]);

        return response()->json([
            'status' => 200,
            'terms' => $terms,
            'scoped' => $request->user()->roleName() === Roles::DOCTOR,
            'rules' => $this->rules(),
        ]);
    }

    /** The students at risk in one term. */
    public function index(Request $request)
    {
        $request->validate([
            'term' => ['nullable', 'integer'],
            'limit' => ['nullable', 'integer', 'min:1', 'max:500'],
            'page' => ['nullable', 'integer', 'min:1'],
        ]);

        $termId = $request->input('term');

        if ($termId === null) {
            $latest = DB::table('times')->orderByDesc('year')->orderByDesc('month')->first();
            $termId = $latest ? (int) $latest->id : null;
        }

        if ($termId === null) {
            return response()->json(['status' => 200, 'term' => null, 'students' => [], 'summary' => null]);
        }

        $term = DB::table('times')->where('id', $termId)->first();

        if ($term === null) {
            return response()->json(['status' => 404, 'message' => 'There is no term with that id.'], 404);
        }

        $pass = self::PASS_MARK;
        $low = self::LOW_ATTENDANCE;
        $failing = self::FAILING_COURSES;

        // The failing count appears in the answer, in the condition and in the
        // order. Written once, because the three have to agree.
        $failed = 'sum(case when (student_facts.year_work + student_facts.final_work) < ' . $pass . ' then 1 else 0 end)';
        $attendance = 'round(avg(student_facts.attendance_percentage) * 100, 1)';

        // The list and its total come from the same grouped query, so the
        // number in the headline and the rows below it cannot disagree: the
        // total is that query counted without the page.
        $grouped = DB::table('student_facts')
            ->join('students', 'students.id', '=', 'student_facts.student_id')
            ->where('student_facts.time_id', $termId)
            ->groupBy('student_facts.student_id', 'students.full_name')
            ->havingRaw(
                $failed . ' >= ' . $failing . ' or (' . $attendance . ' < ' . $low . ' and ' . $failed . ' >= 1)'
            );

        $this->scope($grouped, $request->user());

        // The count runs over the same grouping with one column selected. A
        // bare select * under GROUP BY is rejected by MySQL's ONLY_FULL_GROUP_BY,
        // which is the setting the live database runs with and sqlite does not
        // have, so the subquery names the grouped column.
        $atRisk = (int) DB::query()
            ->fromSub((clone $grouped)->select('student_facts.student_id'), 'at_risk')
            ->count();

        $perPage = (int) ($request->input('limit') ?: 100);
        $page = max(1, (int) ($request->input('page') ?: 1));

        $students = (clone $grouped)
            ->selectRaw(
                'student_facts.student_id as student_id, students.full_name as name,'
                . ' count(*) as courses,'
                . ' ' . $failed . ' as failed,'
                . ' round(avg(student_facts.year_work + student_facts.final_work), 2) as average_mark,'
                . ' ' . $attendance . ' as average_attendance'
            )
            ->orderByRaw($failed . ' desc, ' . $attendance . ' asc, students.full_name asc')
            ->offset(($page - 1) * $perPage)
            ->limit($perPage)
            ->get()->map(function ($row) use ($failing, $low) {
            $reasons = [];

            if ((int) $row->failed >= $failing) {
                $reasons[] = 'below the pass mark in ' . (int) $row->failed . ' of ' . (int) $row->courses . ' courses';
            }

            if ((float) $row->average_attendance < $low && (int) $row->failed >= 1) {
                $reasons[] = 'attendance ' . $row->average_attendance . '% and a course below the pass mark';
            }

            return [
                'student_id' => (int) $row->student_id,
                'name' => $row->name,
                'courses' => (int) $row->courses,
                'failed' => (int) $row->failed,
                'average_mark' => (float) $row->average_mark,
                'average_attendance' => (float) $row->average_attendance,
                'reasons' => $reasons,
            ];
        });

        // The denominator the list is worth reading against: the same rows, the
        // same scope, counted rather than listed.
        $totals = DB::table('student_facts')->where('student_facts.time_id', $termId);
        $this->scope($totals, $request->user());

        return response()->json([
            'status' => 200,
            'term' => ['id' => (int) $term->id, 'label' => self::label($term)],
            'summary' => [
                'students_in_term' => (clone $totals)->distinct()->count('student_id'),
                'rows_in_term' => (clone $totals)->count(),
                'students_at_risk' => $atRisk,
                'shown' => $students->count(),
                'limit' => $perPage,
                'page' => $page,
                'pages' => max(1, (int) ceil($atRisk / $perPage)),
                'capped' => $atRisk > $students->count(),
            ],
            'rules' => $this->rules(),
            'students' => $students,
            'scoped' => $request->user()->roleName() === Roles::DOCTOR,
        ]);
    }

    private function rules(): array
    {
        return [
            'pass_mark' => self::PASS_MARK,
            'low_attendance' => self::LOW_ATTENDANCE,
            'failing_courses' => self::FAILING_COURSES,
        ];
    }

    /** A doctor reads their own rows; qa and dean read the college. */
    private function scope($query, $user): void
    {
        if ($user instanceof Doctor && $user->roleName() === Roles::DOCTOR) {
            $query->where('student_facts.doctor_id', $user->id);
        }
    }
}
