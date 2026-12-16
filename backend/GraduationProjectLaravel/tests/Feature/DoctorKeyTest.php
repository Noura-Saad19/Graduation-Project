<?php

namespace Tests\Feature;

use App\Models\Doctor;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

/**
 * The doctors table is keyed by id, which used to be a double the data load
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
        $first = Doctor::create(['name' => 'First Doctor', 'email' => 'first@graduation.test']);
        $second = Doctor::create(['name' => 'Second Doctor', 'email' => 'second@graduation.test']);

        $this->assertNotNull($first->id);
        $this->assertIsInt($first->id);
        $this->assertGreaterThan($first->id, $second->id);
    }

    public function test_an_id_that_already_exists_keeps_its_value(): void
    {
        DB::table('doctors')->insert(['id' => 120, 'name' => 'Imported Doctor', 'email' => 'imported@graduation.test']);

        $this->assertSame(120, (int) DB::table('doctors')->where('email', 'imported@graduation.test')->value('id'));

        // and the next id the database hands out is above it, so a new doctor
        // cannot take a number an imported one already holds
        $next = Doctor::create(['name' => 'New Doctor', 'email' => 'new@graduation.test']);

        $this->assertGreaterThan(120, $next->id);
    }

    public function test_a_fetched_doctor_can_be_changed_and_read_back(): void
    {
        DB::table('doctors')->insert(['id' => 42, 'name' => 'Original', 'email' => 'doctor@graduation.test']);

        $doctor = Doctor::where('email', 'doctor@graduation.test')->firstOrFail();
        $doctor->name = 'Changed';
        $doctor->save();

        $this->assertSame('Changed', DB::table('doctors')->where('id', 42)->value('name'));
        $this->assertSame(1, DB::table('doctors')->count());
    }

    public function test_the_model_uses_id_as_an_incrementing_int_key(): void
    {
        $doctor = new Doctor();

        $this->assertSame('id', $doctor->getKeyName());
        $this->assertTrue($doctor->getIncrementing());
        $this->assertSame('int', $doctor->getKeyType());
        $this->assertFalse($doctor->usesTimestamps());
    }
}
