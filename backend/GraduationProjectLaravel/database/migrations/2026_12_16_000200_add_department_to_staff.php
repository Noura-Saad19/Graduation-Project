<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * A doctor and a teaching assistant each belong to one of the five departments,
 * and teach only that department's courses. Until now nothing recorded it, so
 * the profile worked a department out of the id and got it wrong for most of
 * the 250 doctors.
 *
 * The generator fills the column; this is the schema it needs.
 */
class AddDepartmentToStaff extends Migration
{
    public function up()
    {
        Schema::table('doctors', function (Blueprint $table) {
            $table->double('department_id')->nullable()->after('id');
        });

        Schema::table('teacher_assistants', function (Blueprint $table) {
            $table->double('department_id')->nullable()->after('id');
        });
    }

    public function down()
    {
        Schema::table('doctors', function (Blueprint $table) {
            $table->dropColumn('department_id');
        });

        Schema::table('teacher_assistants', function (Blueprint $table) {
            $table->dropColumn('department_id');
        });
    }
}
