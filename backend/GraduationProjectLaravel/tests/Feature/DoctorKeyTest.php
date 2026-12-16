<?php

namespace Tests\Feature;

use App\Models\Doctor;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

/**
 * The doctors table is keyed by DrID, which used to be a double the data load
 * assigned by hand and is now an auto-incrementing integer. These tests hold
 * the three things that matter about that change: the database assigns the id,
 * an id that already exists keeps its value, and a doctor fetched from the table
 * can be changed and read back.
 */
class DoctorKeyTest extends TestCase
{
    use RefreshDatabase;

    public function test_the_database_assigns_the_id(): void
    {
        $first = Doctor::create(['DrName' => 'First Doctor', 'email' => 'first@graduation.test']);
        $second = Doctor::create(['DrName' => 'Second Doctor', 'email' => 'second@graduation.test']);

        $this->assertNotNull($first->DrID);
        $this->assertIsInt($first->DrID);
        $this->assertGreaterThan($first->DrID, $second->DrID);
    }

    public function test_an_id_that_already_exists_keeps_its_value(): void
    {
        DB::table('doctors')->insert(['DrID' => 120, 'DrName' => 'Imported Doctor', 'email' => 'imported@graduation.test']);

        $this->assertSame(120, (int) DB::table('doctors')->where('email', 'imported@graduation.test')->value('DrID'));

        // and the next id the database hands out is above it, so a new doctor
        // cannot take a number an imported one already holds
        $next = Doctor::create(['DrName' => 'New Doctor', 'email' => 'new@graduation.test']);

        $this->assertGreaterThan(120, $next->DrID);
    }

    public function test_a_fetched_doctor_can_be_changed_and_read_back(): void
    {
        DB::table('doctors')->insert(['DrID' => 42, 'DrName' => 'Original', 'email' => 'doctor@graduation.test']);

        $doctor = Doctor::where('email', 'doctor@graduation.test')->firstOrFail();
        $doctor->DrName = 'Changed';
        $doctor->save();

        $this->assertSame('Changed', DB::table('doctors')->where('DrID', 42)->value('DrName'));
        $this->assertSame(1, DB::table('doctors')->count());
    }

    public function test_the_model_uses_drid_as_an_incrementing_int_key(): void
    {
        $doctor = new Doctor();

        $this->assertSame('DrID', $doctor->getKeyName());
        $this->assertTrue($doctor->getIncrementing());
        $this->assertSame('int', $doctor->getKeyType());
        $this->assertFalse($doctor->usesTimestamps());
    }
}
