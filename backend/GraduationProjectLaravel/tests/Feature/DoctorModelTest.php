<?php

namespace Tests\Feature;

use App\Models\Doctor;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

/**
 * The Doctor model is keyed by id and the doctors table has no created_at or
 * updated_at, and the model used to declare neither. Eloquent therefore read
 * the right column by luck and the wrong timestamps: reading a doctor worked,
 * and writing one tried to set two columns that are not there, so the change
 * was lost.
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
            'id' => 42,
            'name' => 'Original Name',
            'email' => 'doctor@graduation.test',
            'description' => 'Original description',
        ]);
    }

    public function test_the_model_is_keyed_by_id(): void
    {
        $this->insertDoctor();

        $doctor = Doctor::firstOrFail();

        $this->assertSame('id', $doctor->getKeyName());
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
        $doctor->name = 'Changed Name';
        $doctor->save();

        $this->assertSame('Changed Name', DB::table('doctors')->where('id', 42)->value('name'));
    }

    public function test_saving_a_fetched_doctor_creates_no_second_row(): void
    {
        $this->insertDoctor();

        $doctor = Doctor::firstOrFail();
        $doctor->description = 'A new description';
        $doctor->save();

        $this->assertSame(1, DB::table('doctors')->count());
        $this->assertSame('A new description', DB::table('doctors')->where('id', 42)->value('description'));
    }
}
