<?php

namespace Tests\Feature;

use App\Models\Doctor;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

/**
 * The Doctor model is keyed by DrID and the doctors table has no created_at or
 * updated_at, but the model declared neither. Eloquent therefore assumed an
 * "id" column and timestamps: reading a doctor worked, and writing one updated
 * "where id = null", which matched no row, so a change was silently lost.
 *
 * A Sanctum token hangs off this model's key, so the key is tested here on its
 * own before anything depends on it.
 */
class DoctorModelTest extends TestCase
{
    use RefreshDatabase;

    private function insertDoctor(): void
    {
        DB::table('doctors')->insert([
            'DrID' => 42,
            'DrName' => 'Original Name',
            'email' => 'doctor@graduation.test',
            'Description' => 'Original description',
        ]);
    }

    public function test_the_model_is_keyed_by_drid(): void
    {
        $this->insertDoctor();

        $doctor = Doctor::firstOrFail();

        $this->assertSame('DrID', $doctor->getKeyName());
        $this->assertEquals(42, $doctor->getKey());
        // the key is an auto-incrementing integer since the column changed from
        // a double, so this is true and the key type is int
        $this->assertTrue($doctor->getIncrementing());
        $this->assertSame('int', $doctor->getKeyType());
        $this->assertFalse($doctor->usesTimestamps());
    }

    public function test_a_fetched_doctor_can_be_changed_and_read_back(): void
    {
        $this->insertDoctor();

        $doctor = Doctor::firstOrFail();
        $doctor->DrName = 'Changed Name';
        $doctor->save();

        $this->assertSame('Changed Name', DB::table('doctors')->where('DrID', 42)->value('DrName'));
    }

    public function test_saving_a_fetched_doctor_creates_no_second_row(): void
    {
        $this->insertDoctor();

        $doctor = Doctor::firstOrFail();
        $doctor->Description = 'A new description';
        $doctor->save();

        $this->assertSame(1, DB::table('doctors')->count());
        $this->assertSame('A new description', DB::table('doctors')->where('DrID', 42)->value('Description'));
    }
}
