<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * One index, the only one that changed a plan on this data.
 *
 * The per-year failed-students report filters by year and needs the student for
 * each row. With only the single-column indexes it drove from students - every
 * one of them - and looked up each student's fact rows; with (time_id,
 * student_id) it drives from the year and finds the row it needs directly.
 *
 * Measured on the 91,099-row fact table, five runs, median: 95ms before, 25ms
 * after.
 *
 * Four other candidates were measured and left out because the planner ignored
 * them and the timing did not move: (time_id, course_id), (course_id, ta_id),
 * (ta_id), (doctor_id, course_id, time_id), and a stored generated final grade
 * column with an index on it. The heavy reports spend their time sorting and
 * joining the whole fact table, which no index on these columns removes.
 */
class AddIndexToStudentFacts extends Migration
{
    public function up()
    {
        Schema::table('student_facts', function (Blueprint $table) {
            $table->index(['time_id', 'student_id'], 'student_facts_time_id_student_id_index');
        });
    }

    public function down()
    {
        Schema::table('student_facts', function (Blueprint $table) {
            $table->dropIndex('student_facts_time_id_student_id_index');
        });
    }
}
