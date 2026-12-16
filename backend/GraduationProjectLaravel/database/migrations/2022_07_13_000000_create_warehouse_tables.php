<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * The data warehouse the reports read.
 *
 * These ten tables are not this application's own: they are the star schema the
 * faculty already had, and every report in App\Http\Controllers\Report and
 * App\Http\Controllers\Dashboards is a raw query against them. The definitions
 * here are derived from the .bacpac in Dataset/ (its model.xml), not written by
 * hand.
 *
 * The names are Laravel's, not the source's. The warehouse was exported with
 * the identifiers the exporter saw fit to write - a DrID-style key on every
 * table, a column literally called "E-mail", a "mounth" that is a month, and
 * singular table names - so every query and every model in this application had
 * to spell the exporter's mistakes. A table is now named for its rows and a
 * column for what it holds: the same words in the migration, the model, the
 * relation and the query. The values did not change: every key kept its number,
 * and a row that pointed at doctor 120 still points at doctor 120.
 *
 * Everything in the source was a float or an nvarchar, which is what a
 * warehousing tool writes when it is not asked for anything better. They are
 * kept as double and string here rather than tidied into ints: the queries do
 * arithmetic and joins on them, and a schema that disagrees with the data the
 * queries were written against is a bug waiting for the first report.
 */
class CreateWarehouseTables extends Migration
{
    public function up()
    {
        Schema::create('departments', function (Blueprint $table) {
            $table->double('code')->primary();
            $table->string('department_name')->nullable();
        });

        Schema::create('courses', function (Blueprint $table) {
            $table->double('id')->primary();
            $table->string('name')->nullable();
            $table->double('credit_hours')->nullable();
            $table->double('is_recorded')->nullable();
            $table->string('hours_needed')->nullable();
            $table->string('is_elective')->nullable();
        });

        Schema::create('students', function (Blueprint $table) {
            $table->double('id')->primary();
            $table->string('first_name')->nullable();
            $table->string('last_name')->nullable();
            $table->string('full_name')->nullable();
            $table->string('gender')->nullable();
            $table->double('gpa')->nullable();
            $table->string('email')->nullable();
        });

        Schema::create('doctors', function (Blueprint $table) {
            $table->double('id')->primary();
            $table->string('name')->nullable();
            $table->string('gender')->nullable();
            $table->string('email')->nullable();
            $table->double('birth_year')->nullable();
            $table->string('master_degree')->nullable();
            $table->double('graduation_year')->nullable();
            $table->string('old')->nullable();
            $table->string('password')->nullable();
            $table->text('description')->nullable();
        });

        Schema::create('teacher_assistants', function (Blueprint $table) {
            $table->double('id')->primary();
            $table->string('name')->nullable();
            $table->string('gender')->nullable();
            $table->string('email')->nullable();
            $table->double('birth_year')->nullable();
            $table->double('graduation_year')->nullable();
            $table->double('office_hours')->nullable();
        });

        Schema::create('exams', function (Blueprint $table) {
            $table->double('id')->primary();
            $table->string('exam_level')->nullable();
            $table->string('exam_type')->nullable();
        });

        Schema::create('lab_groups', function (Blueprint $table) {
            $table->double('id')->primary();
            $table->string('group_name')->nullable();
            $table->double('number_of_attendees')->nullable();
        });

        Schema::create('locations', function (Blueprint $table) {
            $table->double('id')->primary();
            $table->string('location_name')->nullable();
        });

        Schema::create('times', function (Blueprint $table) {
            $table->double('id')->primary();
            $table->dateTime('full_time')->nullable();
            $table->double('year')->nullable();
            $table->double('month')->nullable();
        });

        // The fact table: one row per student, course, doctor, exam and term. It
        // has no primary key in the source either; the grain is the whole row.
        //
        // The .bacpac calls this table "studentfacttable", and the model class
        // is still App\Models\StudentFactTable, which names the table explicitly
        // because Eloquent would take that class apart into student_fact_tables.
        Schema::create('student_facts', function (Blueprint $table) {
            $table->double('student_id')->nullable();
            $table->double('course_id')->nullable();
            $table->double('department_code')->nullable();
            $table->double('doctor_id')->nullable();
            $table->double('exam_id')->nullable();
            $table->double('time_id')->nullable();
            $table->double('group_id')->nullable();
            $table->double('ta_id')->nullable();
            $table->double('location_id')->nullable();
            $table->double('ta_score')->nullable();
            $table->double('doctor_score')->nullable();
            $table->double('year_work')->nullable();
            $table->double('final_work')->nullable();
            $table->double('course_success')->nullable();
            $table->double('attendance_percentage')->nullable();

            $table->index('student_id');
            $table->index('course_id');
            $table->index('doctor_id');
            $table->index('time_id');
        });
    }

    public function down()
    {
        foreach ([
            'student_facts', 'times', 'locations', 'lab_groups', 'exams',
            'teacher_assistants', 'doctors', 'students', 'courses', 'departments',
        ] as $table) {
            Schema::dropIfExists($table);
        }
    }
}
