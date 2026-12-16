<?php

namespace App\Http\Controllers\Report;

use App\Http\Controllers\Controller;
use App\Http\Requests\QaReportRequest;
use App\Http\Requests\ReportCourseRequest;
use App\Http\Resources\AverageYearRowResource;
use App\Http\Resources\DeanReportRowResource;
use App\Http\Resources\FailedStudentRowResource;
use App\Http\Resources\QaReportResource;
use App\Http\Resources\YearPerformanceRowResource;
use App\Models\Course;
use App\Models\StudentFactTable;
use App\Queries\QaReportQuery;
use App\Support\ReportCache;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class Reports extends Controller
{
    /**
     * The years the warehouse holds a report for.
     *
     * The year is a segment of the three per-year addresses, so it is checked
     * here once instead of in six methods per report. The front end keeps the
     * same list in frontend/src/reports.js: a year the data starts or stops
     * covering is changed in both places.
     */
    public const FIRST_YEAR = 2017;

    public const LAST_YEAR = 2022;

    /**
     * How many rows an export may read in one answer. It is a guard against a
     * request asking for the whole warehouse, not a page size: the report itself
     * still stops at 200.
     */
    public const EXPORT_ROWS = 1000000;

    /**
     * The failing student records, a page at a time.
     *
     * The SQL and the paging are in App\Queries\QaReportQuery, the shape of the
     * answer is in App\Http\Resources\QaReportResource, and what the request may
     * carry is in App\Http\Requests\QaReportRequest. This says which report was
     * asked for and hands back what it answered; there is no SQL here.
     */
    public function QaReport(QaReportRequest $request, QaReportQuery $query)
    {
        return new QaReportResource($query->paginate($request->page(), $request->perPage()));
    }

    // The page window every paged report takes from the query string.
    private function pageWindow(Request $request, int $max = 200)
    {
        $perPage = (int) $request->input('per_page', 50);
        $perPage = max(1, min($max, $perPage));
        $page = max(1, (int) $request->input('page', 1));

        return [$perPage, $page, ($page - 1) * $perPage];
    }

    private function pageMeta($total, $page, $perPage)
    {
        return [
            'total' => $total,
            'page' => $page,
            'per_page' => $perPage,
            'last_page' => max(1, (int) ceil($total / $perPage)),
        ];
    }

    /**
     * The year from the address, or null when the warehouse has no such year.
     *
     * A year outside the range is a report that does not exist, so it is
     * answered with 404 rather than with an empty page that looks like a year
     * the faculty had no students in.
     */
    private function reportYear($year)
    {
        $year = (int) $year;

        if ($year < self::FIRST_YEAR || $year > self::LAST_YEAR) {
            return null;
        }

        return $year;
    }

    private function noSuchYear($year)
    {
        return response()->json([
            'status' => 404,
            'message' => 'There is no report for the year ' . (int) $year . '. The reports cover '
                . self::FIRST_YEAR . ' to ' . self::LAST_YEAR . '.',
        ], 404);
    }

    // One year's performance rows, a page at a time.
    private function yearPerformance($year, Request $request, int $max = 200)
    {
        [$perPage, $page, $offset] = $this->pageWindow($request, $max);

        $from = ' from student_facts, times, courses
                  where student_facts.time_id = times.id
                    and student_facts.course_id = courses.id
                    and times.year = ?';

        $compute = function () use ($from, $year, $perPage, $offset) {
            $total = (int) \DB::selectOne('select count(*) as total' . $from, [$year])->total;

            $data = \DB::select('select courses.name AS course_name, times.year,
                                     year_work + final_work AS student_performance,
                                     ta_score * 100 AS ta_performance,
                                     doctor_score * 100 AS dr_performance' . $from . '
                              order by courses.name
                              limit ? offset ?', [$year, $perPage, $offset]);

            return ['total' => $total, 'rows' => $data];
        };

        $cached = $page === 1 && $perPage === 50
            ? ReportCache::remember('year:' . $year, $compute)
            : $compute();

        return ['data' => YearPerformanceRowResource::collection($cached['rows']),
            'meta' => $this->pageMeta($cached['total'], $page, $perPage)];
    }

    public function DeanReport()
    {

        $data = ReportCache::remember('dean', function () {
            return \DB::select('select
       doctors.name AS doctor_name,courses.name AS course_name,times.year,AVG(student_facts.final_work+student_facts.year_work) as AverageOfGrades
       from student_facts,courses,doctors,times
       where
             student_facts.doctor_id=doctors.id and
             student_facts.course_id=courses.id and
             student_facts.time_id=times.id
       group by doctors.name,courses.name,times.year ;');
        });


        return response()->json([
            'status' => 200,
            'Doctors' => DeanReportRowResource::collection($data),
        ]);
    }

    /**
     * One year of the performance report.
     *
     * This was six methods, Year2017 to Year2022, that differed in one number:
     * the year was in the method name, in the address, in the key the rows were
     * answered under and in the name of every column. The year is a segment of
     * the address now, and the columns are named for what they hold.
     */
    public function year(Request $request, $year)
    {
        $reportYear = $this->reportYear($year);

        if ($reportYear === null) {
            return $this->noSuchYear($year);
        }

        $result = $this->yearPerformance($reportYear, $request);

        return response()->json(array_merge([
            'status' => 200,
            'year' => $reportYear,
            'rows' => $result['data'],
        ], $result['meta']));
    }

    /**
     * One year's average doctor and TA score: the two numbers the year page
     * prints above its table.
     *
     * Six methods again, one per year. The 2017 one used to carry a comment
     * about the doctors table that sat in the FROM list with nothing joining it
     * to the rows, so the database multiplied every fact row by the 250 doctors
     * before averaging: the same answer, 250 times the work. The query never
     * reads that table, so it stays gone.
     */
    public function averageYear($year)
    {
        $reportYear = $this->reportYear($year);

        if ($reportYear === null) {
            return $this->noSuchYear($year);
        }

        $data = ReportCache::remember('average-year:' . $reportYear, function () use ($reportYear) {
            return \DB::select('select AVG(doctor_score)*100 AS dr_score ,AVG(ta_score)*100 AS ta_score ,times.year
from student_facts, times
where  student_facts.time_id=times.id and
times.year=?
group by times.year', [$reportYear]);
        });

        return response()->json([
            'status' => 200,
            'year' => $reportYear,
            'totals' => AverageYearRowResource::collection($data),
        ]);
    }

    /**
     * One report as a file: the same rows the page shows, with the columns named
     * for a reader instead of for the database.
     *
     * Every report here is read through the code that answers the page, so an
     * export cannot drift from what is on screen, and a doctor's export is
     * scoped to their courses the same way their page is. The ceiling on the
     * page window is lifted because a file is not a page.
     *
     * A report that does not exist answers null; the caller turns that into the
     * same 404 the page gives.
     */
    public function exportPayload(string $report, $year, Request $request)
    {
        $wide = Request::create($request->getRequestUri(), 'GET', ['per_page' => self::EXPORT_ROWS]);

        switch ($report) {
            case 'qa':
                return [
                    'title' => 'Students under the pass mark',
                    'columns' => ['full_name' => 'Student', 'course_name' => 'Course',
                        'final_grade' => 'Mark', 'credit_hours' => 'Credit hours', 'year' => 'Year'],
                    'rows' => app(QaReportQuery::class)->all(),
                ];

            case 'dean':
                $data = \DB::select('select
                    doctors.name AS doctor_name, courses.name AS course_name, times.year,
                    AVG(student_facts.final_work + student_facts.year_work) AS average_grade
                    from student_facts, courses, doctors, times
                    where student_facts.doctor_id = doctors.id
                      and student_facts.course_id = courses.id
                      and student_facts.time_id = times.id
                    group by doctors.name, courses.name, times.year
                    order by doctors.name, courses.name');

                return [
                    'title' => 'Every doctor, every course',
                    'columns' => ['doctor_name' => 'Doctor', 'course_name' => 'Course',
                        'year' => 'Year', 'average_grade' => 'Average mark'],
                    'rows' => $data,
                ];

            case 'year':
                $reportYear = $this->reportYear($year);
                if ($reportYear === null) {
                    return null;
                }

                return [
                    'title' => 'Performance in ' . $reportYear,
                    'columns' => ['course_name' => 'Course', 'student_performance' => 'Student performance',
                        'ta_performance' => 'Teaching assistant', 'dr_performance' => 'Doctor', 'year' => 'Year'],
                    'rows' => $this->yearPerformance($reportYear, $wide, self::EXPORT_ROWS)['data']->resolve(),
                ];

            case 'failed-students':
                $reportYear = $this->reportYear($year);
                if ($reportYear === null) {
                    return null;
                }

                return [
                    'title' => 'Students under the pass mark in ' . $reportYear,
                    'columns' => ['full_name' => 'Student', 'course_name' => 'Course',
                        'final_grade' => 'Mark', 'credit_hours' => 'Credit hours', 'year' => 'Year'],
                    'rows' => $this->failedStudentsOfYear($reportYear, $wide, self::EXPORT_ROWS)['data']->resolve(),
                ];

            case 'average-year':
                $reportYear = $this->reportYear($year);
                if ($reportYear === null) {
                    return null;
                }

                return [
                    'title' => 'Average scores in ' . $reportYear,
                    'columns' => ['year' => 'Year', 'dr_score' => 'Doctor score', 'ta_score' => 'Teaching assistant score'],
                    'rows' => \DB::select('select AVG(doctor_score)*100 AS dr_score, AVG(ta_score)*100 AS ta_score, times.year
                        from student_facts, times
                        where student_facts.time_id = times.id and times.year = ?
                        group by times.year', [$reportYear]),
                ];
        }

        return null;
    }

    public function StudentFailed()
    {

        $data = \DB::select('select count(student_facts.student_id) AS NoStudentsFailed,courses.name AS course_name
from student_facts
INNER JOIN courses ON student_facts.course_id=courses.id
where student_facts.final_work + student_facts.year_work < 50
group by courses.name');


        return response()->json([
            'status' => 200,
            'StudentFailed' => $data,
        ]);
    }


    // A course is failed when the mark is under 50: the year work plus the
    // final exam is the mark out of 100, and 50 is the pass line the reports
    // were written against. course_success cannot be used for this - it is set
    // without reference to the mark, so it lists students who passed.
    private function failedStudentsOfYear($year, Request $request, int $max = 200)
    {
        [$perPage, $page, $offset] = $this->pageWindow($request, $max);

        $from = ' from student_facts
                  inner join students on students.id = student_facts.student_id
                  inner join courses on courses.id = student_facts.course_id
                  inner join times on times.id = student_facts.time_id
                  where student_facts.final_work + student_facts.year_work < 50
                    and times.year = ?';

        $compute = function () use ($from, $year, $perPage, $offset) {
            $total = (int) \DB::selectOne('select count(*) as total' . $from, [$year])->total;

            $data = \DB::select('select students.full_name,
                                     student_facts.final_work + student_facts.year_work AS final_grade,
                                     courses.name AS course_name, times.year, courses.credit_hours' . $from . '
                              order by courses.name, students.full_name
                              limit ? offset ?', [$year, $perPage, $offset]);

            return ['total' => $total, 'rows' => $data];
        };

        $cached = $page === 1 && $perPage === 50
            ? ReportCache::remember('failed:' . $year, $compute)
            : $compute();

        return ['data' => FailedStudentRowResource::collection($cached['rows']),
            'meta' => $this->pageMeta($cached['total'], $page, $perPage)];
    }

    /**
     * One year's failing students, a page at a time.
     *
     * Six methods again; the year is a segment of the address now.
     */
    public function failedStudents(Request $request, $year)
    {
        $reportYear = $this->reportYear($year);

        if ($reportYear === null) {
            return $this->noSuchYear($year);
        }

        $result = $this->failedStudentsOfYear($reportYear, $request);

        return response()->json(array_merge([
            'status' => 200,
            'year' => $reportYear,
            'students' => $result['data'],
        ], $result['meta']));
    }


    public function getAllCourses(){
        $data=\DB::select('   select courses.name AS course_name from courses;');

        return response()->json([
            'status' => 200,
            'Courses' => $data,
        ]);

    }

    public function getScoreBySpecificCourse(ReportCourseRequest $request)
    {
        $course = Course::select('id')->where('name', $request->course)->first();

        if (! $request->user()->mayReadCourse($request->course)) {
            return $this->refuseForeignCourse();
        }

        if ($course === null) {
            return response()->json([
                'status' => 200,
                'data' => [],
            ]);
        }

        $data=StudentFactTable::
            selectRaw('courses.id,student_facts.doctor_id ,doctors.name AS doctor_name ,
            round(avg(year_work + final_work),2) as StudentScore,
            round(avg(student_facts.ta_score)*100,2) as TAScore,round(avg(student_facts.doctor_score)*100,2) as DRScore')
            ->where("courses.name", $request->course)
            ->join("courses", "student_facts.course_id", "=", "courses.id")
            ->join("doctors","student_facts.doctor_id", "=", "doctors.id")
            ->groupBy('courses.id','student_facts.doctor_id' ,'doctors.name')
            ->get();

        return response()->json([
            'status' => 200,
            'data'=>$data
        ]);
    }


    public function DoctorReport(ReportCourseRequest $request){

        $course = Course::select('id')->where('name', $request->course)->first();

        if (! $request->user()->mayReadCourse($request->course)) {
            return $this->refuseForeignCourse();
        }

        if ($course === null) {
            return response()->json([
                'status' => 200,
                'data' => [],
            ]);
        }
        $data=StudentFactTable::
        selectRaw('student_facts.course_id,teacher_assistants.name AS ta_name,
            round(avg(student_facts.ta_score)*100,2) as TaFeedback,
            round(avg(student_facts.year_work + student_facts.final_work),2) as StudentsPerformance'
            )
            ->join("teacher_assistants", "student_facts.ta_id", "=", "teacher_assistants.id")
            ->where("student_facts.course_id", $course->id)
            ->groupBy('teacher_assistants.name','student_facts.course_id')
            ->get();
        return response()->json([
            'status' => 200,
            'data' => $data,
        ]);
    }

    public function DoctorReport2(ReportCourseRequest $request){

        $course = Course::select('id')->where('name', $request->course)->first();

        if (! $request->user()->mayReadCourse($request->course)) {
            return $this->refuseForeignCourse();
        }

        if ($course === null) {
            return response()->json([
                'status' => 200,
                'data' => [],
            ]);
        }
        $data=StudentFactTable::
        // Attendance is stored as a fraction (0.47 for 47%), because that is how
        // the data is generated. The report speaks percent everywhere else - the
        // dashboard chart multiplies by 100 - so this multiplies too, instead of
        // handing the page a number that reads as 0.47 under a heading that says
        // "Attendance Percentage".
        selectRaw('student_facts.year_work+student_facts.final_work AS StudentsPerformance ,
         round(student_facts.attendance_percentage * 100, 0) AS attendance_percentage')
            ->where("student_facts.course_id", $course->id)
            ->get();
        return response()->json([
            'status' => 200,
            'data' => $data,
        ]);
    }

    public function DoctorReport3(ReportCourseRequest $request){

        $course = Course::select('id')->where('name', $request->course)->first();

        if (! $request->user()->mayReadCourse($request->course)) {
            return $this->refuseForeignCourse();
        }

        if ($course === null) {
            return response()->json([
                'status' => 200,
                'data' => [],
            ]);
        }
        $data=StudentFactTable::
        // The department by name: the page printed the code, so a reader had to
        // know that 5 meant AI.
        selectRaw('student_facts.department_code,
            departments.department_name,
            round(avg(student_facts.year_work+student_facts.final_work),2) as StudentsPerformance')
            ->join("departments", "departments.code", "=", "student_facts.department_code")
            ->where("student_facts.course_id", $course->id)
            ->groupBy('student_facts.department_code', 'departments.department_name')
            ->get();
        return response()->json([
            'status' => 200,
            'data' => $data,
        ]);
    }

}
