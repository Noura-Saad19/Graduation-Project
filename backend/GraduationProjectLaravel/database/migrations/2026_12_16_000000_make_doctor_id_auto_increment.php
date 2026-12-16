<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * The doctors table is keyed by DrID, which was a double the data load had to
 * assign by hand: two rows could collide on it, and every insert had to work out
 * the next number first. It becomes a BIGINT UNSIGNED AUTO_INCREMENT, so the
 * database assigns it and the value is guaranteed unique.
 *
 * The rows keep the ids they already have. This is a column change on the
 * existing table, not a drop and recreate, so studentfacttables.DoctorID still
 * points at the same doctor: the old values are whole numbers stored as doubles
 * (120.0), and converting the column to an integer keeps them as 120.
 */
class MakeDoctorIdAutoIncrement extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        if (DB::getDriverName() === 'sqlite') {
            $this->rebuildForSqlite('INTEGER');

            return;
        }

        // MySQL keeps the primary key and converts the values in place; adding
        // AUTO_INCREMENT needs the column to be a key, which it already is.
        DB::statement('ALTER TABLE doctors MODIFY DrID BIGINT UNSIGNED NOT NULL AUTO_INCREMENT');
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        if (DB::getDriverName() === 'sqlite') {
            $this->rebuildForSqlite('DOUBLE');

            return;
        }

        DB::statement('ALTER TABLE doctors MODIFY DrID DOUBLE NOT NULL');
    }

    /**
     * SQLite cannot alter a column's type or its auto-increment in place, so the
     * table is rebuilt around the same rows: copy into the new shape, drop the
     * old table, put the new one in its place. The ids are copied across
     * unchanged, which is what keeps the references pointing at the same doctor.
     *
     * @param  string  $idType
     * @return void
     */
    private function rebuildForSqlite($idType)
    {
        $primary = $idType === 'INTEGER' ? 'INTEGER PRIMARY KEY AUTOINCREMENT' : 'DOUBLE PRIMARY KEY';

        DB::statement('PRAGMA foreign_keys = OFF');

        DB::statement('CREATE TABLE doctors_rebuild (
            DrID '.$primary.',
            DrName VARCHAR(255) NULL,
            Gender VARCHAR(255) NULL,
            email VARCHAR(255) NULL,
            BirthYear DOUBLE NULL,
            MasterDegree VARCHAR(255) NULL,
            GraduationYear DOUBLE NULL,
            old VARCHAR(255) NULL,
            password VARCHAR(255) NULL,
            Description TEXT NULL
        )');

        DB::statement('INSERT INTO doctors_rebuild (DrID, DrName, Gender, email, BirthYear, MasterDegree, GraduationYear, old, password, Description)
            SELECT DrID, DrName, Gender, email, BirthYear, MasterDegree, GraduationYear, old, password, Description FROM doctors');

        Schema::drop('doctors');

        DB::statement('ALTER TABLE doctors_rebuild RENAME TO doctors');

        DB::statement('PRAGMA foreign_keys = ON');
    }
}
