<?php

namespace App\Http\Controllers\Dashboards;

use App\Http\Controllers\Controller;
use App\Http\Requests\DashboardCourseRequest;
use App\Models\course;
use App\Models\studentfacttable;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{

    //chart1
    public function averageGPA(){
        $result = DB::select(DB::raw("SELECT YEAR(time.FullTime) AS StudentYears ,
        AVG(students.GPA) as StudentGPAs
        FROM ((studentfacttables
        INNER JOIN students ON studentfacttables.StudentID = students.StudentID)
        INNER JOIN time ON studentfacttables.TimeID  = time.TimeID)
        Where time.mounth=9
        group by studentfacttables.TimeID , YEAR(time.FullTime)"));
//        $data="";
//        foreach($result as $val){
//            $data.="['".$val->StudentYears."',".$val->StudentGPAs."'],";
//        }
        return response()->json([
            'status' => 200,
            'chart1' => $result,
        ]);
    }

    //chart1Doctor
    /*public function relationExamType(){
        $result = DB::select(DB::raw("SELECT exams.ExamType, Count(studentfacttables.FinalWork) AS avgFinalWork
                FROM (studentfacttables
                INNER JOIN exams ON studentfacttables.examID  = exams.examID)
                where (studentfacttables.FinalWork)>18
                group by exams.ExamType"));
        return response()->json([
            'status' => 200,
            'chart1' => $result,
        ]);
    }*/
    //Chart1 Doctor
    public function relationExamType(DashboardCourseRequest $request){
        // The course is named, the way the three ...ForCourse endpoints beside
        // this one take it. An unknown name has nothing to count, so it answers
        // with an empty chart rather than failing.
        $course=course::select('CID')->where('CourseName',$request->course1)->first();

        if (! $request->user()->mayReadCourse($request->course1)) {
            return $this->refuseForeignCourse();
        }

        if ($course === null) {
            return response()->json([
                'status' => 200,
                'chart1' => [],
            ]);
        }

        $data=studentfacttable::
        selectRaw('exams.ExamType ,
        count(studentfacttables.FinalWork) as avgFinalWork,
        round(avg(studentfacttables.FinalWork), 1) as avgFinalMark')
            ->where("studentfacttables.CourseID", $course->CID)
            ->where('studentfacttables.FinalWork', '>', 18)
            ->join("exams", "studentfacttables.ExamID", "=", "exams.examID")
            ->whereNotNull('exams.ExamType')
            ->groupBy('exams.ExamType')
            ->orderBy('exams.ExamType')
            ->get();
        return response()->json([
            'status' => 200,
            'chart1' => $data,
        ]);

    }
    //chart 1 Dean
    // The chart counts students who did not pass a course. A course is failed
    // when the mark - year work plus the final exam - is under 50, which is the
    // same test the failed-students reports use. CourseSuccess is not used: it
    // is set without reference to the mark.
    public function relationBetSuccessYears(){
        $result = DB::select(DB::raw("SELECT YEAR(time.FullTime) AS Years,
        sum(case when studentfacttables.YearWork + studentfacttables.FinalWork < 50 then 1 else 0 end) AS countFailed
        FROM studentfacttables
        INNER JOIN time ON studentfacttables.TimeID = time.TimeID
        where time.mounth=9
        group by YEAR(time.FullTime)
        order by YEAR(time.FullTime)"));
        return response()->json([
            'status' => 200,
            'chart1' => $result,
        ]);
    }


    //chart4 QA

    //CS
    public function getCSPerformance()
    {
        $data = \DB::select('select avg(distinct students.GPA) as CSStudents
        from students,studentfacttables
        where DeptCode=1 and students.StudentID=studentfacttables.StudentID');
        return response()->json([
            'status' => 200,
            'CSPerformance' => $data,
        ]);
    }
    //IS
    public function getISPerformance()
    {
        $data = \DB::select('select avg(distinct students.GPA) as ISStudents
        from students,studentfacttables
        where DeptCode=2 and students.StudentID=studentfacttables.StudentID');
        return response()->json([
            'status' => 200,
            'ISPerformance' => $data,
        ]);
        // dd($data);
    }
    //IT
    public function getITPerformance()
    {
        $data = \DB::select('select avg(distinct students.GPA) as ITStudents
        from students,studentfacttables
        where DeptCode=3 and students.StudentID=studentfacttables.StudentID');
        return response()->json([
            'status' => 200,
            'ITPerformance' => $data,
        ]);
        // dd($data);
    }
    //DS
    public function getDSPerformance()
    {
        $data = \DB::select('select avg(distinct students.GPA) as DSStudents
        from students,studentfacttables
        where DeptCode=4 and students.StudentID=studentfacttables.StudentID');
        return response()->json([
            'status' => 200,
            'DSPerformance' => $data,
        ]);
        // dd($data);
    }
    //AI
    public function getAIPerformance()
    {
        $data = \DB::select('select avg(distinct students.GPA) as AIStudents
        from students,studentfacttables
        where DeptCode=5 and students.StudentID=studentfacttables.StudentID');
        return response()->json([
            'status' => 200,
            'AIPerformance' => $data,
        ]);
        // dd($data);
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
            'select count(distinct studentfacttables.StudentID) as '.$alias.'
             from studentfacttables where DeptCode = ?',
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
        $data=\DB::select('select avg(GPA)/4*100 as StudentPerformance from students;');
        return response()->json([
            'status' => 200,
            'StudentPerformance' => $data,
        ]);

    }
    public function doctorPerformance(){
        $data=\DB::select('select avg(DrScore)*100 as DoctorPerformance from studentfacttables;');
        return response()->json([
            'status' => 200,
            'DoctorPerformance' => $data,
        ]);
    }
    public function TAPerformance(){
        $data=\DB::select('select avg(TaScore)*100 as TAPerformance from studentfacttables;');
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
        $course=course::select('CID')->where('CourseName',$request->course1)->first();

        if (! $request->user()->mayReadCourse($request->course1)) {
            return $this->refuseForeignCourse();
        }

        if ($course === null) {
            return response()->json([
                'status'=> 200,
                'Studentper'=> null,
            ]);
        }

        $sum=studentfacttable::where('CourseID',$course->CID)->sum(\DB::raw('YearWork + FinalWork'));
        $count=studentfacttable::where('CourseID',$course->CID)->count();
        $avg=$count > 0 ? $sum/$count : null;
        session(['Studentper' => $avg]);
        return response()->json([
            'status'=> 200,
            'Studentper'=>$avg,
        ]);

    }
    public function TAPerformanceForCourse(DashboardCourseRequest $request)
    {
        $course=course::select('CID')->where('CourseName',$request->course1)->first();

        if (! $request->user()->mayReadCourse($request->course1)) {
            return $this->refuseForeignCourse();
        }

        if ($course === null) {
            return response()->json([
                'status'=> 200,
                'TAper'=> null,
            ]);
        }

        $result= studentfacttable::where('CourseID',$course->CID)->avg('TaScore')*100;
        session(['TAper' => $result]);
        return response()->json([
            'status'=> 200,
            'TAper'=>$result,
        ]);

    }
    public function attendancePercentageForCourse(DashboardCourseRequest $request){
        $course=course::select('CID')->where('CourseName',$request->course1)->first();

        if (! $request->user()->mayReadCourse($request->course1)) {
            return $this->refuseForeignCourse();
        }

        if ($course === null) {
            return response()->json([
                'status'=> 200,
                'Attendper'=> null,
            ]);
        }

        $result= studentfacttable::where('CourseID',$course->CID)->avg('AttendancePercentage')*100;
        session(['Attendper' => $result]);
        return response()->json([
            'status'=> 200,
            'Attendper'=>$result,
        ]);
//        $data=\DB::select('select avg(AttendancePercentage)*1000 as AtendancePercentage from studentfacttables where CourseID=1;');
//        return response()->json([
//            'status' => 200,
//            'attendancePercentageForCourse' => $data,
//        ]);
    }

    public function getStudentsCount(){
        $data=\DB::select(' select count(distinct (StudentID)) as Students from students');
        return response()->json([
            'status' => 200,
            'Students' => $data,
        ]);

    }
    public function getDoctorsCount(){
        $data=\DB::select('select count(distinct (DrID)) as Doctors from doctors;');
        return response()->json([
            'status' => 200,
            'Doctors' => $data,
        ]);

    }
    public function getTAsCount(){
        $data=\DB::select('select count(distinct (TaID)) as TAs  from teacherassistants;');
        return response()->json([
            'status' => 200,
            'TAs' => $data,
        ]);

    }
    public function getDepartmentsCount(){
        $data=\DB::select('select count(distinct (Dep_code)) as Departments  from departments;');
        return response()->json([
            'status' => 200,
            'Departments' => $data,
        ]);
    }



    //    public function studentPerformanceForCourse(Request $request){
//        $course=course::select('CID')->where('CourseName',$request->course1)->get();
//        $sum=studentfacttable::select(\DB::raw('SUM(YearWork + FinalWork) as StudentPerformanceForCourse')->where('CourseID',$course0->CID)->get();
//        $result= studentfacttable::
//            select(DB::raw('SUM(YearWork + FinalWork) as StudentPerformanceForCourse'))
//                ->where('CourseID',$course0->CID)->avg('StudentPerformanceForCourse')*1000;
//        session(['Studentper' => $result]);
//        return response()->json([
//            'status'=> 200,
//            'Studentper'=>$result,
//        ]);
////        $data=\DB::select('select avg(YearWork+FinalWork)*10 as StudentPerformanceForCourse from studentfacttables where CourseID=1;');
////        return response()->json([
////            'status' => 200,
////            'studentPerformanceForCourse' => $data,
////        ]);
//    }
////    public function TAPerformanceForCourse(){
////        $data=\DB::select('select avg(TaScore)*1000 as TAPerformanceForCourse from studentfacttables where CourseID=1;');
////        return response()->json([
////            'status' => 200,
////            'TAPerformanceForCourse' => $data,
////        ]);
////    }
//for doctor
//
//Ta Performnce
//select avg(TaScore)*100 as TAPerformance from studentfacttable where CourseID=1;
//
//STudent Performce
//select avg(YearWork+FinalWork) as StudentPerformance from studentfacttable where CourseID=1;
//
//Atendance
//
//select avg(AttendancePercentage)*100 as AtendancePercentage from studentfacttable where CourseID=1;
//
//
//QA:
//
//-Doctor Performance: Avg of (year work +final work)
//
//-TA performance: Tascore OR avg of year work
//
//-Students performance: avg of gpas
//
//
//——- Doctors ——-
//
//Ta Performance : msh 3rfa bsra7a lesa mmkn n5leh 3la asas el Tascore wla 3la asas el yearwork bt3 el mada eli darsha
//
//-Attendance percentage performance: Avg of attendance percentage lel talba fel mada el dr darseha
//
//Students performance el yearwork + finalwork bt3 el mada eli el dr drsha
//
//——- Dean ——
//Nfs el Qa lel students w el doctors bs
}

//select count(distinct StudentID) as CSStudents
//from studentfacttable
//where DeptCode=1
//------------------------------------
//select count(distinct StudentID) as ISStudents
//from studentfacttable
//where DeptCode=2
//-------------------------------------
//select count(distinct StudentID) as ITStudents
//from studentfacttable
//where DeptCode=3
//-------------------------------------
//select count(distinct StudentID) as DSStudents
//from studentfacttable
//where DeptCode=4
//-------------------------------------
//select count(distinct StudentID) as AIStudents
//from studentfacttable
//where DeptCode=5

