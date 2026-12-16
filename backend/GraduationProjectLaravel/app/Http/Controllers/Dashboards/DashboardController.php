<?php

namespace App\Http\Controllers\Dashboards;

use App\Http\Controllers\Controller;
use App\Http\Requests\DashboardCourseRequest;
use App\Models\Course;
use App\Models\StudentFactTable;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{

    // Both charts use the year of the full timestamp, not the warehouse label.
    private function fullTimeYear(): string
    {
        return DB::connection()->getDriverName() === 'sqlite'
            ? "CAST(strftime('%Y', times.full_time) AS INTEGER)"
            : 'YEAR(times.full_time)';
    }

    //chart1
    public function averageGPA(){
        $year = $this->fullTimeYear();
        $result = DB::select("SELECT {$year} AS StudentYears ,
        AVG(students.gpa) as StudentGPAs
        FROM ((student_facts
        INNER JOIN students ON student_facts.student_id = students.id)
        INNER JOIN times ON student_facts.time_id  = times.id)
        Where times.month=9
        group by student_facts.time_id, {$year}");
        return response()->json([
            'status' => 200,
            'chart1' => $result,
        ]);
    }

    //Chart1 Doctor
    public function relationExamType(DashboardCourseRequest $request){
        // The course is named, the way the three ...ForCourse endpoints beside
        // this one take it. An unknown name has nothing to count, so it answers
        // with an empty chart rather than failing.
        $course=Course::select('id')->where('name',$request->course1)->first();

        if (! $request->user()->mayReadCourse($request->course1)) {
            return $this->refuseForeignCourse();
        }

        if ($course === null) {
            return response()->json([
                'status' => 200,
                'chart1' => [],
            ]);
        }

        // Every result counts, and the mark is the student's final mark: the
        // coursework (year_work) plus the exam (final_work). The old query kept
        // only rows whose exam part was above 18 and averaged that part alone,
        // so a course with 521 results reported 384 of them and an average that
        // was not the final mark at all.
        $data=StudentFactTable::
        selectRaw('exams.exam_type ,
        count(*) as avgFinalWork,
        round(avg(student_facts.year_work + student_facts.final_work), 1) as avgFinalMark')
            ->where("student_facts.course_id", $course->id)
            ->join("exams", "student_facts.exam_id", "=", "exams.id")
            ->whereNotNull('exams.exam_type')
            ->groupBy('exams.exam_type')
            ->orderBy('exams.exam_type')
            ->get();
        return response()->json([
            'status' => 200,
            'chart1' => $data,
        ]);

    }
    //chart 1 Dean
    // The chart counts students who did not pass a course. A course is failed
    // when the mark - year work plus the final exam - is under 50, which is the
    // same test the failed-students reports use. course_success is not used: it
    // is set without reference to the mark.
    public function relationBetSuccessYears(){
        $year = $this->fullTimeYear();
        $result = DB::select("SELECT {$year} AS Years,
        sum(case when student_facts.year_work + student_facts.final_work < 50 then 1 else 0 end) AS countFailed
        FROM student_facts
        INNER JOIN times ON student_facts.time_id = times.id
        where times.month=9
        group by {$year}
        order by {$year}");
        return response()->json([
            'status' => 200,
            'chart1' => $result,
        ]);
    }


    //chart4 QA

    //CS
    public function getCSPerformance()
    {
        $data = \DB::select('select avg(distinct students.gpa) as CSStudents
        from students,student_facts
        where student_facts.department_code=1 and students.id=student_facts.student_id');
        return response()->json([
            'status' => 200,
            'CSPerformance' => $data,
        ]);
    }
    //IS
    public function getISPerformance()
    {
        $data = \DB::select('select avg(distinct students.gpa) as ISStudents
        from students,student_facts
        where student_facts.department_code=2 and students.id=student_facts.student_id');
        return response()->json([
            'status' => 200,
            'ISPerformance' => $data,
        ]);
    }
    //IT
    public function getITPerformance()
    {
        $data = \DB::select('select avg(distinct students.gpa) as ITStudents
        from students,student_facts
        where student_facts.department_code=3 and students.id=student_facts.student_id');
        return response()->json([
            'status' => 200,
            'ITPerformance' => $data,
        ]);
    }
    //DS
    public function getDSPerformance()
    {
        $data = \DB::select('select avg(distinct students.gpa) as DSStudents
        from students,student_facts
        where student_facts.department_code=4 and students.id=student_facts.student_id');
        return response()->json([
            'status' => 200,
            'DSPerformance' => $data,
        ]);
    }
    //AI
    public function getAIPerformance()
    {
        $data = \DB::select('select avg(distinct students.gpa) as AIStudents
        from students,student_facts
        where student_facts.department_code=5 and students.id=student_facts.student_id');
        return response()->json([
            'status' => 200,
            'AIPerformance' => $data,
        ]);
    }
    // Chart 3,2
    // The five departments' student counts, which the dean's dashboard draws
    // beside the average each one scores. Same shape as the ...Performance
    // methods above: one row, the count under the department's own key.
    public function getCSCount()
    {
        return $this->departmentCount(1, 'CSCount', 'CSStudents');
    }

    public function getISCount()
    {
        return $this->departmentCount(2, 'ISCount', 'ISStudents');
    }

    public function getITCount()
    {
        return $this->departmentCount(3, 'ITCount', 'ITStudents');
    }

    public function getDSCount()
    {
        return $this->departmentCount(4, 'DSCount', 'DSStudents');
    }

    public function getAICount()
    {
        return $this->departmentCount(5, 'AICount', 'AIStudents');
    }

    /**
     * How many students a department has taught, counted once each however many
     * rows they appear in.
     */
    private function departmentCount($deptCode, $key, $alias)
    {
        $data = \DB::select(
            'select count(distinct student_facts.student_id) as '.$alias.'
             from student_facts where department_code = ?',
            [$deptCode]
        );

        return response()->json([
            'status' => 200,
            $key => $data,
        ]);
    }

    // The GPA is on the four point scale, so the percentage it prints is the
    // average out of 4.0 - not the average times ten, which reads as a mark out
    // of ten and disagrees with the GPA every other page shows.
    public function studentPerformance(){
        $data=\DB::select('select avg(gpa)/4*100 as StudentPerformance from students;');
        return response()->json([
            'status' => 200,
            'StudentPerformance' => $data,
        ]);

    }
    public function doctorPerformance(){
        $data=\DB::select('select avg(doctor_score)*100 as DoctorPerformance from student_facts;');
        return response()->json([
            'status' => 200,
            'DoctorPerformance' => $data,
        ]);
    }
    public function TAPerformance(){
        $data=\DB::select('select avg(ta_score)*100 as TAPerformance from student_facts;');
        return response()->json([
            'status' => 200,
            'TAPerformance' => $data,
        ]);
    }

    public function studentPerformanceForCourse(DashboardCourseRequest $request)
    {
        // The course is named, the way every ...ForCourse endpoint beside this
        // one takes it. An unknown name has nothing to average, so it answers
        // with null rather than dividing by nothing.
        $course=Course::select('id')->where('name',$request->course1)->first();

        if (! $request->user()->mayReadCourse($request->course1)) {
            return $this->refuseForeignCourse();
        }

        if ($course === null) {
            return response()->json([
                'status'=> 200,
                'Studentper'=> null,
            ]);
        }

        $sum=StudentFactTable::where('course_id',$course->id)->sum(\DB::raw('year_work + final_work'));
        $count=StudentFactTable::where('course_id',$course->id)->count();
        $avg=$count > 0 ? $sum/$count : null;
        session(['Studentper' => $avg]);
        return response()->json([
            'status'=> 200,
            'Studentper'=>$avg,
        ]);

    }
    public function TAPerformanceForCourse(DashboardCourseRequest $request)
    {
        $course=Course::select('id')->where('name',$request->course1)->first();

        if (! $request->user()->mayReadCourse($request->course1)) {
            return $this->refuseForeignCourse();
        }

        if ($course === null) {
            return response()->json([
                'status'=> 200,
                'TAper'=> null,
            ]);
        }

        $result= StudentFactTable::where('course_id',$course->id)->avg('ta_score')*100;
        session(['TAper' => $result]);
        return response()->json([
            'status'=> 200,
            'TAper'=>$result,
        ]);

    }
    public function attendancePercentageForCourse(DashboardCourseRequest $request){
        $course=Course::select('id')->where('name',$request->course1)->first();

        if (! $request->user()->mayReadCourse($request->course1)) {
            return $this->refuseForeignCourse();
        }

        if ($course === null) {
            return response()->json([
                'status'=> 200,
                'Attendper'=> null,
            ]);
        }

        $result= StudentFactTable::where('course_id',$course->id)->avg('attendance_percentage')*100;
        session(['Attendper' => $result]);
        return response()->json([
            'status'=> 200,
            'Attendper'=>$result,
        ]);
    }

    public function getStudentsCount(){
        $data=\DB::select(' select count(distinct (id)) as Students from students');
        return response()->json([
            'status' => 200,
            'Students' => $data,
        ]);

    }
    public function getDoctorsCount(){
        $data=\DB::select('select count(distinct (id)) as Doctors from doctors;');
        return response()->json([
            'status' => 200,
            'Doctors' => $data,
        ]);

    }
    public function getTAsCount(){
        $data=\DB::select('select count(distinct (id)) as TAs  from teacher_assistants;');
        return response()->json([
            'status' => 200,
            'TAs' => $data,
        ]);

    }
    public function getDepartmentsCount(){
        $data=\DB::select('select count(distinct (code)) as Departments  from departments;');
        return response()->json([
            'status' => 200,
            'Departments' => $data,
        ]);
    }

}

// What each dashboard figure means, as the team wrote it down:
//
// QA:
// - Doctor performance: avg of (year work + final work)
// - TA performance: ta_score, or the average of the year work
// - Students performance: avg of GPAs
//
// Doctors:
// - TA performance: not settled; ta_score, or the year work of the course they teach
// - Attendance percentage: avg of the students' attendance in the course they teach
// - Students performance: year work + final work of the course they teach
//
// Dean:
// - the same as QA, for students and doctors
