<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * One index, the only one that changed a plan on this data.
 *
 * The per-year failed-students report filters by year and needs the student for
 * each row. With only the single-column indexes it drove from students - every
 * one of them - and looked up each student's fact rows; with (TimeID, StudentID)
 * it drives from the year and finds the row it needs directly.
 *
 * Measured on the 91,099-row fact table, five runs, median: 95ms before, 25ms
 * after.
 *
 * Four other candidates were measured and left out because the planner ignored
 * them and the timing did not move: (TimeID, CourseID), (CourseID, TAID), (TAID),
 * (DoctorID, CourseID, TimeID), and a stored generated FinalGrade column with an
 * index on it. The heavy reports spend their time sorting and joining the whole
 * fact table, which no index on these columns removes.
 */
class AddIndexToStudentfacttables extends Migration
{
    public function up()
    {
        Schema::table('studentfacttables', function (Blueprint $table) {
            $table->index(['TimeID', 'StudentID'], 'studentfacttables_time_student_index');
        });
    }

    public function down()
    {
        Schema::table('studentfacttables', function (Blueprint $table) {
            $table->dropIndex('studentfacttables_time_student_index');
        });
    }
}
