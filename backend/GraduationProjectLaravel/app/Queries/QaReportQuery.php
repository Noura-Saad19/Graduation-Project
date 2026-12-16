<?php

namespace App\Queries;

use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Pagination\LengthAwarePaginator as Paginator;
use App\Support\ReportCache;
use Illuminate\Support\Facades\DB;

/**
 * The QA report: every student who scored under the pass mark, a page at a time.
 *
 * The report is about 25,000 rows and 2.6 MB - a long wait on a slow connection
 * and more than a browser needs at once - so it is read a page at a time and the
 * count comes with it.
 *
 * The SQL for one report lives here and nowhere else. The controller says which
 * report it wants, the resource says what shape the answer takes, and this says
 * how the rows are read.
 */
class QaReportQuery
{
    /**
     * The mark a course is failed under: the year work plus the final exam, out
     * of 100. 50 is the pass line every report in this application was written
     * against.
     */
    public const PASS_MARK = 50;

    public const DEFAULT_PER_PAGE = 50;

    public const MAX_PER_PAGE = 200;

    /**
     * The rows every statement in this report reads, and the where clause they
     * share.
     *
     * The exams join selects nothing and filters nothing of its own: it is here
     * because a fact row without an exam is not a mark, so the join is what
     * drops it. Removing it changes the total, which is why it stays.
     */
    private const FROM = 'from student_facts, students, times, courses, exams
             where student_facts.student_id = students.id
               and student_facts.course_id = courses.id
               and student_facts.exam_id = exams.id
               and student_facts.time_id = times.id
               and student_facts.final_work + student_facts.year_work < '.self::PASS_MARK;

    /**
     * One page of the report, and the count that page is out of.
     *
     * Two statements: the count, then the window. The rows are ordered by course
     * and then by name, so a student who failed two courses is next to
     * themselves and the page reads the same every time it is asked for.
     */
    public function paginate(int $page, int $perPage): LengthAwarePaginator
    {
        $perPage = $this->perPage($perPage);
        $page = max(1, $page);

        $compute = function () use ($perPage, $page) {
            $total = (int) DB::selectOne('select count(*) as total '.self::FROM)->total;

            $rows = DB::select('select students.full_name,
                                   student_facts.final_work + student_facts.year_work AS final_grade,
                                   courses.name AS course_name, times.year, courses.credit_hours
                            '.self::FROM.'
                            order by courses.name, students.full_name
                            limit ? offset ?', [$perPage, ($page - 1) * $perPage]);

            return ['total' => $total, 'rows' => $rows];
        };

        $cached = $page === 1 && $perPage === self::DEFAULT_PER_PAGE
            ? ReportCache::remember('qa', $compute)
            : $compute();

        return new Paginator($cached['rows'], $cached['total'], $perPage, $page);
    }

    /**
     * Every row the report has, for an export.
     *
     * The page size a reader is given stops at MAX_PER_PAGE on purpose. A file
     * is not a page: the whole report goes out in one stream, so this reads the
     * same rows with no window. It is only reachable from the export, which is
     * behind the same role check as the report itself.
     */
    public function all(): array
    {
        return DB::select('select students.full_name,
                                   student_facts.final_work + student_facts.year_work AS final_grade,
                                   courses.name AS course_name, times.year, courses.credit_hours
                            '.self::FROM.'
                            order by courses.name, students.full_name');
    }

    /**
     * A page size the report will answer: one row at least, MAX_PER_PAGE at most.
     *
     * The request normalizes the value it was given, and this holds the bound
     * again, so a caller that is not the request cannot ask for the whole table
     * in one answer.
     */
    public function perPage(int $perPage): int
    {
        return max(1, min(self::MAX_PER_PAGE, $perPage));
    }
}
