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
 * hand, and the identifiers are kept exactly as they were there - DrID, CID,
 * examID, E-mail, mounth and the rest - because the queries name them.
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
            $table->double('Dep_code')->primary();
            $table->string('DepartementName')->nullable();
        });

        Schema::create('courses', function (Blueprint $table) {
            $table->double('CID')->primary();
            $table->string('CourseName')->nullable();
            $table->double('CreditHours')->nullable();
            $table->double('isRecorded')->nullable();
            $table->string('HoursNeaded')->nullable();
            $table->string('isElective')->nullable();
        });

        Schema::create('students', function (Blueprint $table) {
            $table->double('StudentID')->primary();
            $table->string('FirstName')->nullable();
            $table->string('LastName')->nullable();
            $table->string('FullName')->nullable();
            $table->string('Gender')->nullable();
            $table->double('GPA')->nullable();
            // The source column is literally called "E-mail", and the dashboards
            // select it by that name.
            $table->string('E-mail')->nullable();
        });

        Schema::create('doctors', function (Blueprint $table) {
            $table->double('DrID')->primary();
            $table->string('DrName')->nullable();
            $table->string('Gender')->nullable();
            $table->string('email')->nullable();
            $table->double('BirthYear')->nullable();
            $table->string('MasterDegree')->nullable();
            $table->double('GraduationYear')->nullable();
            $table->string('old')->nullable();
            $table->string('password')->nullable();
            $table->text('Description')->nullable();
        });

        Schema::create('teacherassistants', function (Blueprint $table) {
            $table->double('TAID')->primary();
            $table->string('TAName')->nullable();
            $table->string('Gender')->nullable();
            $table->string('Email')->nullable();
            $table->double('BirthYear')->nullable();
            $table->double('GraduationYear')->nullable();
            $table->double('OfficeHours')->nullable();
        });

        Schema::create('exams', function (Blueprint $table) {
            $table->double('examID')->primary();
            $table->string('ExamLevel')->nullable();
            $table->string('ExamType')->nullable();
        });

        Schema::create('labgroups', function (Blueprint $table) {
            $table->double('GID')->primary();
            $table->string('GroupName')->nullable();
            $table->double('numberOfAttendees')->nullable();
        });

        Schema::create('locations', function (Blueprint $table) {
            $table->double('LocationID')->primary();
            $table->string('LocationName')->nullable();
        });

        Schema::create('time', function (Blueprint $table) {
            $table->double('TimeID')->primary();
            $table->dateTime('FullTime')->nullable();
            $table->double('Year')->nullable();
            $table->double('mounth')->nullable();
        });

        // The fact table: one row per student, course, doctor, exam and term. It
        // has no primary key in the source either; the grain is the whole row.
        //
        // The .bacpac calls this table "studentfacttable". It is created here as
        // "studentfacttables" because that is the name the application asks for:
        // the model class is App\Models\StudentFactTable, Laravel pluralises it,
        // and 226 lines of the existing queries spell it that way. Naming it the
        // other way round would have meant editing every one of them to satisfy
        // the exporter's spelling.
        Schema::create('studentfacttables', function (Blueprint $table) {
            $table->double('StudentID')->nullable();
            $table->double('CourseID')->nullable();
            $table->double('DeptCode')->nullable();
            $table->double('DoctorID')->nullable();
            $table->double('examID')->nullable();
            $table->double('TimeID')->nullable();
            $table->double('GID')->nullable();
            $table->double('TAID')->nullable();
            $table->double('LocationID')->nullable();
            $table->double('TaScore')->nullable();
            $table->double('DrScore')->nullable();
            $table->double('YearWork')->nullable();
            $table->double('FinalWork')->nullable();
            $table->double('CourseSuccess')->nullable();
            $table->double('AttendancePercentage')->nullable();

            $table->index('StudentID');
            $table->index('CourseID');
            $table->index('DoctorID');
            $table->index('TimeID');
        });
    }

    public function down()
    {
        foreach ([
            'studentfacttables', 'time', 'locations', 'labgroups', 'exams',
            'teacherassistants', 'doctors', 'students', 'courses', 'departments',
        ] as $table) {
            Schema::dropIfExists($table);
        }
    }
}
