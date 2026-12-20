<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * The rows a demo shipped with, kept so a cleanup can tell them from a
 * visitor's. One row per row: the table, its key, and the row itself as it was.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('demo_baseline', function (Blueprint $table) {
            $table->id();
            $table->string('table_name', 64);
            $table->string('row_key', 64);
            $table->longText('payload');
            $table->unique(['table_name', 'row_key']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('demo_baseline');
    }
};
