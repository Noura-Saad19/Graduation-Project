<?php

namespace Tests\Feature\Demo;

use App\Models\User;
use App\Support\DemoBaseline;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

/**
 * The cleanup that keeps the demo looking the way it shipped.
 *
 * The warehouse is imported rather than seeded, so the demo is whatever was in
 * the database when the copy was recorded. Two promises are tested here: what a
 * visitor added goes, and what the demo shipped with stays - same rows, same
 * keys, same values, including the rows a visitor changed.
 */
class DemoCleanTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        config(['demo.enabled' => true]);

        DB::table('departments')->insert([
            ['code' => 10, 'department_name' => 'Computer Science'],
            ['code' => 20, 'department_name' => 'Mathematics'],
        ]);

        DB::table('courses')->insert([
            ['id' => 101, 'name' => 'Databases', 'credit_hours' => 3],
            ['id' => 102, 'name' => 'Algorithms', 'credit_hours' => 4],
        ]);

        User::factory()->create(['email' => 'demo@example.test']);

        DemoBaseline::capture();
    }

    public function test_the_demos_own_rows_survive_a_clean(): void
    {
        $before = $this->counts();

        $this->artisan('demo:clean')->assertExitCode(0);

        $this->assertSame($before, $this->counts());
        $this->assertSame(['Databases', 'Algorithms'], DB::table('courses')->orderBy('id')->pluck('name')->all());
    }

    public function test_what_a_visitor_added_is_removed(): void
    {
        $before = $this->counts();

        DB::table('courses')->insert(['id' => 999, 'name' => 'A course a visitor added', 'credit_hours' => 3]);
        DB::table('departments')->insert(['code' => 99, 'department_name' => 'Visitor department']);
        User::factory()->create(['email' => 'visitor@example.test']);

        $this->artisan('demo:clean')->assertExitCode(0);

        $this->assertSame(0, DB::table('courses')->where('id', 999)->count());
        $this->assertSame(0, DB::table('departments')->where('code', 99)->count());
        $this->assertSame(0, DB::table('users')->where('email', 'visitor@example.test')->count());

        $this->assertSame($before, $this->counts());
    }

    public function test_a_row_a_visitor_changed_is_written_back(): void
    {
        DB::table('courses')->where('id', 101)->update(['name' => 'Renamed by a visitor']);

        $this->artisan('demo:clean')->assertExitCode(0);

        $this->assertSame('Databases', DB::table('courses')->where('id', 101)->value('name'));
    }

    public function test_a_double_keyed_table_is_handled(): void
    {
        // the warehouse keys on doubles and one table keys on `code`, so the copy
        // has to compare keys as strings rather than as integers
        DB::table('departments')->insert(['code' => 20.5, 'department_name' => 'Visitor department']);

        $this->artisan('demo:clean')->assertExitCode(0);

        $this->assertSame(0, DB::table('departments')->where('code', 20.5)->count());
        $this->assertSame(2, DB::table('departments')->count());
    }

    public function test_a_visitor_row_keyed_by_a_fraction_is_removed(): void
    {
        // courses are keyed by a double. Compared as numbers 101.5 is 101, so a
        // visitor's row would look like the demo's own and survive; compared as
        // strings it is a key of its own and goes, and the demo's 101 stays.
        DB::table('courses')->insert(['id' => 101.5, 'name' => 'A course a visitor added', 'credit_hours' => 3]);

        $this->artisan('demo:clean')->assertExitCode(0);

        $this->assertSame(0, DB::table('courses')->where('id', 101.5)->count());
        $this->assertSame('Databases', DB::table('courses')->where('id', 101)->value('name'));
    }

    public function test_a_demo_row_keyed_by_a_fraction_is_kept(): void
    {
        // The demo's own rows can carry a fractional key. Cast to an integer,
        // 201.5 becomes 201, which is in no copy: the row would be deleted as a
        // visitor's and written back as missing on the same run, every run.
        DB::table('courses')->insert(['id' => 201.5, 'name' => 'A course of the demo', 'credit_hours' => 3]);

        DemoBaseline::capture();

        $result = DemoBaseline::clean();

        $this->assertSame(0, $result['deleted'], 'a row of the demo must not be counted as a visitor\'s');
        $this->assertSame(0, $result['restored'], 'and it must not be written back every run');
        $this->assertSame(1, DB::table('courses')->where('id', 201.5)->count());
    }

    public function test_a_failure_half_way_leaves_the_demo_as_it_was(): void
    {
        DB::table('courses')->insert(['id' => 999, 'name' => 'A course a visitor added', 'credit_hours' => 3]);
        DB::table('departments')->insert(['code' => 99, 'department_name' => 'Visitor department']);

        // departments is walked after courses, so the database refusing this
        // delete means the course the cleanup already removed has to come back.
        DB::statement("CREATE TRIGGER demo_clean_failure BEFORE DELETE ON departments BEGIN SELECT RAISE(ABORT, 'the database refused this one'); END");

        try {
            DemoBaseline::clean();
            $this->fail('the cleanup was expected to stop on the refused delete');
        } catch (\Illuminate\Database\QueryException $exception) {
            $this->assertStringContainsString('refused this one', $exception->getMessage());
        } finally {
            DB::statement('DROP TRIGGER IF EXISTS demo_clean_failure');
        }

        $this->assertSame(1, DB::table('courses')->where('id', 999)->count(), 'the course the cleanup deleted before it failed has to be back');
        $this->assertTrue(DemoBaseline::exists(), 'a failed run must not lose the copy');
    }

    public function test_it_refuses_without_a_copy_to_compare_against(): void
    {
        DB::table('demo_baseline')->delete();

        $before = $this->counts();

        $this->artisan('demo:clean')->assertExitCode(1);

        $this->assertSame($before, $this->counts());
    }

    public function test_it_refuses_when_demo_mode_is_off(): void
    {
        config(['demo.enabled' => false]);

        $before = $this->counts();

        $this->artisan('demo:clean')->assertExitCode(1);

        $this->assertSame($before, $this->counts());
    }

    public function test_the_copy_can_be_recorded_and_replaced(): void
    {
        $this->artisan('demo:baseline')->assertExitCode(0);
        $this->assertTrue(DemoBaseline::exists());

        $count = DB::table('demo_baseline')->count();

        $this->artisan('demo:baseline')->assertExitCode(0);
        $this->assertSame($count, DB::table('demo_baseline')->count());

        DB::table('courses')->insert(['id' => 103, 'name' => 'Later', 'credit_hours' => 2]);

        $this->artisan('demo:baseline', ['--fresh' => true])->assertExitCode(0);
        $this->assertSame($count + 1, DB::table('demo_baseline')->count());
    }

    /**
     * @return array<string, int>
     */
    private function counts(): array
    {
        return [
            'departments' => DB::table('departments')->count(),
            'courses' => DB::table('courses')->count(),
            'users' => DB::table('users')->count(),
        ];
    }
}
