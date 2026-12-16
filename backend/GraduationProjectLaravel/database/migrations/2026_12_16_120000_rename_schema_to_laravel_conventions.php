<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * The warehouse tables were named the way the source data named them: singular
 * tables, id columns called DrID or CID, a column with a hyphen in its name, and
 * a few misspellings. This renames them to what Laravel expects, so a model, a
 * relation and a query can all say the same word.
 *
 * The values do not change. Every key keeps its number, because the columns are
 * renamed in place rather than recreated: a row that pointed at doctor 120 still
 * points at doctor 120.
 *
 * MySQL has no RENAME COLUMN before 8.0, so the column's own definition is read
 * from information_schema and carried into CHANGE. SQLite has RENAME COLUMN, and
 * updates the indexes that mention the column by itself.
 */
class RenameSchemaToLaravelConventions extends Migration
{
    /**
     * Tables whose name changes, in the order they are renamed.
     */
    private const TABLES = [
        'teacherassistants' => 'teacher_assistants',
        'labgroups' => 'lab_groups',
        'time' => 'times',
        'studentfacttables' => 'student_facts',
    ];

    /**
     * Columns to rename, keyed by the table's new name.
     */
    private const COLUMNS = [
        'departments' => [
            'Dep_code' => 'code',
            'DepartementName' => 'department_name',
        ],
        'courses' => [
            'CID' => 'id',
            'CourseName' => 'name',
            'CreditHours' => 'credit_hours',
            'isRecorded' => 'is_recorded',
            'HoursNeaded' => 'hours_needed',
            'isElective' => 'is_elective',
            'DeptCode' => 'department_code',
        ],
        'students' => [
            'StudentID' => 'id',
            'FirstName' => 'first_name',
            'LastName' => 'last_name',
            'FullName' => 'full_name',
            'Gender' => 'gender',
            'GPA' => 'gpa',
            'E-mail' => 'email',
        ],
        'doctors' => [
            'DrID' => 'id',
            'DrName' => 'name',
            'Gender' => 'gender',
            'BirthYear' => 'birth_year',
            'MasterDegree' => 'master_degree',
            'GraduationYear' => 'graduation_year',
            'Description' => 'description',
        ],
        'teacher_assistants' => [
            'TAID' => 'id',
            'TAName' => 'name',
            'Gender' => 'gender',
            'Email' => 'email',
            'BirthYear' => 'birth_year',
            'GraduationYear' => 'graduation_year',
            'OfficeHours' => 'office_hours',
        ],
        'exams' => [
            'examID' => 'id',
            'ExamLevel' => 'exam_level',
            'ExamType' => 'exam_type',
        ],
        'lab_groups' => [
            'GID' => 'id',
            'GroupName' => 'group_name',
            'numberOfAttendees' => 'number_of_attendees',
        ],
        'locations' => [
            'LocationID' => 'id',
            'LocationName' => 'location_name',
        ],
        'times' => [
            'TimeID' => 'id',
            'FullTime' => 'full_time',
            'Year' => 'year',
            'mounth' => 'month',
        ],
        'student_facts' => [
            'StudentID' => 'student_id',
            'CourseID' => 'course_id',
            'DeptCode' => 'department_code',
            'DoctorID' => 'doctor_id',
            'examID' => 'exam_id',
            'TimeID' => 'time_id',
            'GID' => 'group_id',
            'TAID' => 'ta_id',
            'LocationID' => 'location_id',
            'TaScore' => 'ta_score',
            'DrScore' => 'doctor_score',
            'YearWork' => 'year_work',
            'FinalWork' => 'final_work',
            'CourseSuccess' => 'course_success',
            'AttendancePercentage' => 'attendance_percentage',
        ],
    ];

    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        foreach (self::TABLES as $from => $to) {
            if (Schema::hasTable($from) && ! Schema::hasTable($to)) {
                Schema::rename($from, $to);
            }
        }

        foreach (self::COLUMNS as $table => $columns) {
            foreach ($columns as $from => $to) {
                $this->renameColumn($table, $from, $to);
            }
        }
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        foreach (array_reverse(self::COLUMNS, true) as $table => $columns) {
            foreach (array_reverse($columns, true) as $to => $from) {
                $this->renameColumn($table, $from, $to);
            }
        }

        foreach (array_reverse(self::TABLES, true) as $to => $from) {
            if (Schema::hasTable($to) && ! Schema::hasTable($from)) {
                Schema::rename($to, $from);
            }
        }
    }

    /**
     * Rename one column, keeping its type, nullability, default and key.
     *
     * @param  string  $table
     * @param  string  $from
     * @param  string  $to
     * @return void
     */
    private function renameColumn($table, $from, $to)
    {
        if (! Schema::hasTable($table) || ! Schema::hasColumn($table, $from)) {
            return;
        }

        if (DB::getDriverName() === 'sqlite') {
            DB::statement('ALTER TABLE "'.$table.'" RENAME COLUMN "'.$from.'" TO "'.$to.'"');

            return;
        }

        $column = DB::selectOne(
            'select COLUMN_TYPE as type, IS_NULLABLE as nullable, COLUMN_DEFAULT as dflt, EXTRA as extra
             from information_schema.COLUMNS
             where TABLE_SCHEMA = database() and TABLE_NAME = ? and COLUMN_NAME = ?',
            [$table, $from]
        );

        if ($column === null) {
            return;
        }

        $definition = $column->type;
        $definition .= $column->nullable === 'NO' ? ' NOT NULL' : ' NULL';

        if ($column->dflt !== null) {
            $definition .= " DEFAULT '".$column->dflt."'";
        }

        if ($column->extra !== '') {
            $definition .= ' '.$column->extra;
        }

        DB::statement('ALTER TABLE `'.$table.'` CHANGE `'.$from.'` `'.$to.'` '.$definition);
    }
}
