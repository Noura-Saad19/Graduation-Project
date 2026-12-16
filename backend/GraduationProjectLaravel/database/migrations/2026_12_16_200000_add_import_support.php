<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * What an import needs that the warehouse does not have yet.
 *
 * 1. A row of the fact table is one student in one course in one term, so that
 *    triple is the natural key. Without a unique index a second import doubles
 *    the table instead of correcting it.
 * 2. A batch and its rows: what was uploaded, how many rows were accepted, and
 *    for each rejected row the line it came from and the reason, so the person
 *    who uploaded it can fix the sheet rather than guess.
 */
class AddImportSupport extends Migration
{
    public function up()
    {
        Schema::table('student_facts', function (Blueprint $table) {
            $table->unique(['student_id', 'course_id', 'time_id'], 'student_facts_natural_key');
        });

        Schema::create('import_batches', function (Blueprint $table) {
            $table->id();
            $table->string('file_name');
            $table->string('status');          // previewed, committed, failed
            $table->unsignedInteger('rows_total')->default(0);
            $table->unsignedInteger('rows_accepted')->default(0);
            $table->unsignedInteger('rows_rejected')->default(0);
            $table->foreignId('created_by')->nullable();
            $table->timestamps();
        });

        Schema::create('import_rows', function (Blueprint $table) {
            $table->id();
            $table->foreignId('batch_id')->constrained('import_batches')->cascadeOnDelete();
            $table->unsignedInteger('line');
            $table->string('status');          // accepted, rejected
            $table->string('reason')->nullable();
            $table->json('payload')->nullable();
            $table->timestamps();

            $table->index(['batch_id', 'status']);
        });
    }

    public function down()
    {
        Schema::dropIfExists('import_rows');
        Schema::dropIfExists('import_batches');

        Schema::table('student_facts', function (Blueprint $table) {
            $table->dropUnique('student_facts_natural_key');
        });
    }
}
