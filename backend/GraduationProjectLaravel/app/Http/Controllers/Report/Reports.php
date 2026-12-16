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
                                   student_facts.final_work + student_facts.year_work AS FinalGrade,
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
                                     year_work + final_work AS StudentPerformanceIn' . $year . ',
                                     ta_score * 100 AS TAPerformanceIn' . $year . ',
                                     doctor_score * 100 AS DRPerformanceIn' . $year . $from . '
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

    public function Year2017(Request $request)
    {
        $result = $this->yearPerformance(2017, $request);

        return response()->json(array_merge([
            'status' => 200,
            'Year2017' => $result['data'],
        ], $result['meta']));
    }

    public function Year2018(Request $request)
    {
        $result = $this->yearPerformance(2018, $request);

        return response()->json(array_merge([
            'status' => 200,
            'Year2018' => $result['data'],
        ], $result['meta']));
    }

    public function Year2019(Request $request)
    {
        $result = $this->yearPerformance(2019, $request);

        return response()->json(array_merge([
            'status' => 200,
            'Year2019' => $result['data'],
        ], $result['meta']));
    }

    public function Year2020(Request $request)
    {
        $result = $this->yearPerformance(2020, $request);

        return response()->json(array_merge([
            'status' => 200,
            'Year2020' => $result['data'],
        ], $result['meta']));
    }

    public function Year2021(Request $request)
    {
        $result = $this->yearPerformance(2021, $request);

        return response()->json(array_merge([
            'status' => 200,
            'Year2021' => $result['data'],
        ], $result['meta']));
    }

    public function Year2022(Request $request)
    {
        $result = $this->yearPerformance(2022, $request);

        return response()->json(array_merge([
            'status' => 200,
            'Year2022' => $result['data'],
        ], $result['meta']));
    }

    public function AverageYear2017()
    {

        // The doctors table used to sit in this FROM list with nothing joining it
        // to the rows, so the database multiplied every fact row by the 250
        // doctors before averaging: the same answer, 250 times the work. The
        // query never reads it, so it is gone.
        $data = \DB::select('select AVG(doctor_score)*100 AS DRScore ,AVG(ta_score)*100 AS TAScore ,times.year
from student_facts, times
where  student_facts.time_id=times.id and
times.year=2017
group by times.year');

        return response()->json([
            'status' => 200,
            'AverageYear2017' => AverageYearRowResource::collection($data),
        ]);
    }

    public function AverageYear2018()
    {

        $data = \DB::select('select AVG(doctor_score)*100 AS DRScore ,AVG(ta_score)*100 AS TAScore ,times.year
from student_facts, times
where  student_facts.time_id=times.id and
times.year=2018
group by times.year');


        return response()->json([
            'status' => 200,
            'AverageYear2018' => AverageYearRowResource::collection($data),
        ]);
    }

    public function AverageYear2019()
    {

        $data = \DB::select('select AVG(doctor_score)*100 AS DRScore ,AVG(ta_score)*100 AS TAScore ,times.year
from student_facts, times
where  student_facts.time_id=times.id and
times.year=2019
group by times.year');


        return response()->json([
            'status' => 200,
            'AverageYear2019' => AverageYearRowResource::collection($data),
        ]);
    }

    public function AverageYear2020()
    {

        $data = \DB::select('select AVG(doctor_score)*100 AS DRScore ,AVG(ta_score)*100 AS TAScore ,times.year
from student_facts, times
where  student_facts.time_id=times.id and
times.year=2020
group by times.year');


        return response()->json([
            'status' => 200,
            'AverageYear2020' => AverageYearRowResource::collection($data),
        ]);
    }

    public function AverageYear2021()
    {

        $data = \DB::select('select AVG(doctor_score)*100 AS DRScore ,AVG(ta_score)*100 AS TAScore ,times.year
from student_facts, times
where  student_facts.time_id=times.id and
times.year=2021
group by times.year');


        return response()->json([
            'status' => 200,
            'AverageYear2021' => AverageYearRowResource::collection($data),
        ]);
    }

    public function AverageYear2022()
    {

        $data = \DB::select('select AVG(doctor_score)*100 AS DRScore ,AVG(ta_score)*100 AS TAScore ,times.year
from student_facts, times
where  student_facts.time_id=times.id and
times.year=2022
group by times.year');


        return response()->json([
            'status' => 200,
            'AverageYear2022' => AverageYearRowResource::collection($data),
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
                                     student_facts.final_work + student_facts.year_work AS FinalGrade,
                                     courses.name AS course_name, times.year, courses.credit_hours' . $from . '
                              order by courses.name, students.full_name
                              limit ? offset ?', [$year, $perPage, $offset]);

        return ['data' => FailedStudentRowResource::collection($data), 'meta' => $this->pageMeta($total, $page, $perPage)];
    }

    public function FailedStudent2017(Request $request)
    {
        $result = $this->failedStudentsOfYear(2017, $request);

        return response()->json(array_merge([
            'status' => 200,
            'Students' => $result['data'],
        ], $result['meta']));
    }

    public function FailedStudent2018(Request $request)
    {
        $result = $this->failedStudentsOfYear(2018, $request);

        return response()->json(array_merge([
            'status' => 200,
            'Students' => $result['data'],
        ], $result['meta']));
    }

    public function FailedStudent2019(Request $request)
    {
        $result = $this->failedStudentsOfYear(2019, $request);

        return response()->json(array_merge([
            'status' => 200,
            'Students' => $result['data'],
        ], $result['meta']));
    }

    public function FailedStudent2020(Request $request)
    {
        $result = $this->failedStudentsOfYear(2020, $request);

        return response()->json(array_merge([
            'status' => 200,
            'Students' => $result['data'],
        ], $result['meta']));
    }

    public function FailedStudent2021(Request $request)
    {
        $result = $this->failedStudentsOfYear(2021, $request);

        return response()->json(array_merge([
            'status' => 200,
            'Students' => $result['data'],
        ], $result['meta']));
    }

    public function FailedStudent2022(Request $request)
    {
        $result = $this->failedStudentsOfYear(2022, $request);

        return response()->json(array_merge([
            'status' => 200,
            'Students' => $result['data'],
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
