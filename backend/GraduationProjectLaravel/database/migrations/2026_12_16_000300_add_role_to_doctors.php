<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * What an account may reach: the whole college (qa, dean) or its own courses
 * (doctor).
 *
 * The column is on doctors rather than users because a token is issued to a
 * Doctor (see the sanctum guard's provider in config/auth.php), so a role
 * anywhere else would never be read.
 *
 * The two demo accounts are named here rather than in the data: the warehouse
 * rows carry no role, and App\Support\Roles::restoreKnownAccounts() does the
 * same after an import.
 */
class AddRoleToDoctors extends Migration
{
    public function up()
    {
        if (! Schema::hasColumn('doctors', 'role')) {
            Schema::table('doctors', function (Blueprint $table) {
                // Default rather than nullable: a row the importer writes has no
                // role of its own, and everyone in this table teaches.
                $table->string('role', 20)->default('doctor');
            });
        }

        // Rows that existed before the column keep the default; these two are
        // the accounts that are not plain doctors.
        DB::table('doctors')->where('email', 'qa.demo@fci-cu.edu.eg')->update(['role' => 'qa']);
        DB::table('doctors')->where('email', 'dean.demo@fci-cu.edu.eg')->update(['role' => 'dean']);
    }

    public function down()
    {
        if (Schema::hasColumn('doctors', 'role')) {
            Schema::table('doctors', function (Blueprint $table) {
                $table->dropColumn('role');
            });
        }
    }
}
