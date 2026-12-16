<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::create('doctor_password_resets', function (Blueprint $table) {
            $table->string('email')->primary();
            $table->string('token');
            $table->timestamp('created_at')->nullable();
        });

        // Fingerprint of the retired shared bcrypt hash, not the password.
        $fingerprint = 'ae30bfe85543d03e3f10d37d6e84b5922a4ada93cff8aa7f817033f68b6e5321';
        DB::table('doctors')->select('id', 'password')->whereNotNull('password')->chunkById(200, function ($rows) use ($fingerprint) {
            $ids = $rows->filter(fn ($row) => hash_equals($fingerprint, hash('sha256', $row->password)))->pluck('id');
            if ($ids->isNotEmpty()) {
                DB::table('doctors')->whereIn('id', $ids)->update(['password' => null]);
                DB::table('personal_access_tokens')->where('tokenable_type', App\Models\Doctor::class)
                    ->whereIn('tokenable_id', $ids)->delete();
            }
        });
        DB::table('doctors')->whereNotNull('old')->update(['old' => null]);
    }

    public function down()
    {
        // Rolling back does not restore retired credentials.
        Schema::dropIfExists('doctor_password_resets');
    }
};
