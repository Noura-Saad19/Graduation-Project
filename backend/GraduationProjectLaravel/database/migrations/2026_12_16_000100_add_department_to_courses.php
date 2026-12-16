<?php

use App\Support\AssignCourseDepartments;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * A course belongs to a department, and until now that was only true of the fact
 * rows: a course was in a department because the students taking it were. This
 * puts the department on the course itself, filled from the data that is already
 * there (see App\Support\AssignCourseDepartments), and refuses to write anything
 * if a course's rows disagree about which department it is.
 */
class AddDepartmentToCourses extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::table('courses', function (Blueprint $table) {
            // The same type and name as the fact table's column, so the two can
            // be joined on and compared without casting.
            $table->double('department_code')->nullable()->after('name');
        });

        (new AssignCourseDepartments())->run();
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::table('courses', function (Blueprint $table) {
            $table->dropColumn('department_code');
        });
    }
}
