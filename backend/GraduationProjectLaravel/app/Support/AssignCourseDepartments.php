<?php

namespace App\Support;

use Illuminate\Support\Facades\DB;
use RuntimeException;

/**
 * Gives every course the department it already belongs to.
 *
 * The department lived only on the fact rows: a course was in a department
 * because the students taking it were. That is enough to answer a question but
 * not enough to say what a course is, so the course gets the column too.
 *
 * The value is taken from the data rather than mapped by hand. A course whose
 * fact rows name one department gets that one. A course whose rows name more
 * than one is a real disagreement about what the course is, and this refuses to
 * choose: it stops, and names the courses, rather than writing an answer the
 * data does not support. A course with no fact rows yet is left empty, because
 * there is nothing to copy.
 */
class AssignCourseDepartments
{
    /**
     * Fill courses.department_code from the fact rows.
     *
     * @return array{assigned: int, empty: array<int, mixed>}
     *
     * @throws RuntimeException when a course's fact rows name more than one department
     */
    public function run()
    {
        $byCourse = [];
        $empty = [];

        foreach (DB::table('courses')->orderBy('id')->pluck('id') as $courseId) {
            $codes = DB::table('student_facts')
                ->where('course_id', $courseId)
                ->whereNotNull('department_code')
                ->pluck('department_code')
                ->map(function ($code) {
                    // doubles compare badly, so the key is the value rounded to
                    // the precision the data actually carries
                    return round((float) $code, 4);
                })
                ->unique()
                ->values();

            if ($codes->isEmpty()) {
                $empty[] = $courseId;

                continue;
            }

            $byCourse[$courseId] = $codes;
        }

        $conflicts = array_filter($byCourse, function ($codes) {
            return $codes->count() > 1;
        });

        if ($conflicts !== []) {
            $described = [];

            foreach ($conflicts as $courseId => $codes) {
                $described[] = 'course '.$courseId.' is in '.$codes->implode(' and ');
            }

            throw new RuntimeException(
                'These courses have fact rows in more than one department, so the course department cannot be taken from the data: '
                .implode('; ', $described)
                .'. Nothing was written.'
            );
        }

        foreach ($byCourse as $courseId => $codes) {
            DB::table('courses')->where('id', $courseId)->update(['department_code' => $codes->first()]);
        }

        $mismatch = DB::table('student_facts as facts')
            ->join('courses', 'courses.id', '=', 'facts.course_id')
            ->whereNotNull('courses.department_code')
            ->whereNotNull('facts.department_code')
            ->whereRaw('ABS(facts.department_code - courses.department_code) > 0.0001')
            ->count();

        if ($mismatch > 0) {
            throw new RuntimeException(
                $mismatch.' fact row(s) name a department their course does not. Nothing was written.'
            );
        }

        return ['assigned' => count($byCourse), 'empty' => $empty];
    }
}
