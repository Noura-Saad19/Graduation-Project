<?php

namespace App\Http\Controllers\Report;

use App\Http\Controllers\Controller;
use App\Http\Requests\ReportCourseRequest;
use App\Models\Course;
use App\Models\StudentFactTable;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use App\Http\Resources\AverageYearRowResource;
use App\Http\Resources\DeanReportRowResource;
use App\Http\Resources\FailedStudentRowResource;
use App\Http\Resources\QaReportRowResource;
use App\Http\Resources\YearPerformanceRowResource;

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
     * The failing student records, a page at a time.
     *
     * The whole set is about 25,000 rows and 2.6 MB, which is a long wait on a
     * slow connection and more than a browser needs at once. The page size and
     * the page number come from the query string; the answer carries the total so
     * the page can say where it is and how far it goes.
     */
    public function QaReport(Request $request)
    {
        $perPage = (int) $request->input('per_page', 50);
        $perPage = max(1, min(200, $perPage));
        $page = max(1, (int) $request->input('page', 1));

        $from = 'from student_facts, students, times, courses, exams
                 where student_facts.student_id = students.id
                   and student_facts.course_id = courses.id
                   and student_facts.exam_id = exams.id
                   and student_facts.time_id = times.id
                   and student_facts.final_work + student_facts.year_work < 50';

        $total = (int) DB::selectOne('select count(*) as total '.$from)->total;

        $data = DB::select('select students.full_name,
                                   student_facts.final_work + student_facts.year_work AS final_grade,
                                   courses.name AS course_name, times.year, courses.credit_hours
                            '.$from.'
                            order by courses.name, students.full_name
                            limit ? offset ?', [$perPage, ($page - 1) * $perPage]);

        return response()->json([
            'status' => 200,
            'Students' => QaReportRowResource::collection($data),
            'total' => $total,
            'page' => $page,
            'per_page' => $perPage,
            'last_page' => max(1, (int) ceil($total / $perPage)),
        ]);
    }

    // The page window every paged report takes from the query string.
    private function pageWindow(Request $request)
    {
        $perPage = (int) $request->input('per_page', 50);
        $perPage = max(1, min(200, $perPage));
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
    private function yearPerformance($year, Request $request)
    {
        [$perPage, $page, $offset] = $this->pageWindow($request);

        $from = ' from student_facts, times, courses
                  where student_facts.time_id = times.id
                    and student_facts.course_id = courses.id
                    and times.year = ?';

        $total = (int) \DB::selectOne('select count(*) as total' . $from, [$year])->total;

        $data = \DB::select('select courses.name AS course_name, times.year,
                                     year_work + final_work AS student_performance,
                                     ta_score * 100 AS ta_performance,
                                     doctor_score * 100 AS dr_performance' . $from . '
                              order by courses.name
                              limit ? offset ?', [$year, $perPage, $offset]);

        return ['data' => YearPerformanceRowResource::collection($data), 'meta' => $this->pageMeta($total, $page, $perPage)];
    }

    public function DeanReport()
    {

        $data = \DB::select('select
       doctors.name AS doctor_name,courses.name AS course_name,times.year,AVG(student_facts.final_work+student_facts.year_work) as AverageOfGrades
       from student_facts,courses,doctors,times
       where
             student_facts.doctor_id=doctors.id and
             student_facts.course_id=courses.id and
             student_facts.time_id=times.id
       group by doctors.name,courses.name,times.year ;');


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

        $data = \DB::select('select AVG(doctor_score)*100 AS dr_score ,AVG(ta_score)*100 AS ta_score ,times.year
from student_facts, times
where  student_facts.time_id=times.id and
times.year=?
group by times.year', [$reportYear]);

        return response()->json([
            'status' => 200,
            'year' => $reportYear,
            'totals' => AverageYearRowResource::collection($data),
        ]);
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
    private function failedStudentsOfYear($year, Request $request)
    {
        [$perPage, $page, $offset] = $this->pageWindow($request);

        $from = ' from student_facts
                  inner join students on students.id = student_facts.student_id
                  inner join courses on courses.id = student_facts.course_id
                  inner join times on times.id = student_facts.time_id
                  where student_facts.final_work + student_facts.year_work < 50
                    and times.year = ?';

        $total = (int) \DB::selectOne('select count(*) as total' . $from, [$year])->total;

        $data = \DB::select('select students.full_name,
                                     student_facts.final_work + student_facts.year_work AS final_grade,
                                     courses.name AS course_name, times.year, courses.credit_hours' . $from . '
                              order by courses.name, students.full_name
                              limit ? offset ?', [$year, $perPage, $offset]);

        return ['data' => FailedStudentRowResource::collection($data), 'meta' => $this->pageMeta($total, $page, $perPage)];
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
