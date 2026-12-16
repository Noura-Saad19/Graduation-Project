<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        if (DB::connection()->getDriverName() === 'sqlite') {
            // SQLite 3.35+ can drop it without adding Doctrine DBAL to Laravel 8.
            DB::statement('ALTER TABLE doctors DROP COLUMN old');
            return;
        }

        Schema::table('doctors', function (Blueprint $table) {
            $table->dropColumn('old');
        });
    }

    public function down()
    {
        Schema::table('doctors', function (Blueprint $table) {
            $table->string('old')->nullable();
        });
    }
};
