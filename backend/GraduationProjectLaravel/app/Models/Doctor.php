<?php

namespace App\Models;

use App\Support\Roles;
use Illuminate\Auth\Authenticatable;
use Illuminate\Auth\Passwords\CanResetPassword;
use Illuminate\Contracts\Auth\Authenticatable as AuthenticatableContract;
use Illuminate\Contracts\Auth\CanResetPassword as CanResetPasswordContract;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

// Authenticatable as well as token-bearing: the SPA signs in with a session
// cookie, and a session guard can only hold a model that implements the
// contract. HasApiTokens is kept for the bearer tokens the API still accepts,
// which is what the tests and any script use.
class Doctor extends Model implements AuthenticatableContract, CanResetPasswordContract
{
    use Authenticatable, CanResetPassword, HasApiTokens, HasFactory, Notifiable;

    // The doctors table is keyed by id, an auto-incrementing integer since the
    // migration that changed it from a double the data load had to assign by
    // hand, and it has no created_at or updated_at columns. All four of these
    // matter: without the key, Eloquent would read the wrong column; without the
    // timestamps flag it would try to write two columns that are not there; and
    // a Sanctum token hangs off this key, so it has to be right.
    //
    // This block was declared twice when two branches that each added it were
    // merged, which is a fatal error rather than a last-one-wins.
    protected $primaryKey = 'id';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = false;

    // Never in an API response. The sign-in answer carries the whole doctor row,
    // and the password hash and the old plain-text field were going out with it.
    protected $hidden = ['password', 'old'];

    // 'role' is deliberately not fillable: it decides what the account may
    // reach, so it must not be settable from a request body the way a name or
    // a degree is. It is written by the migration and by the warehouse import.
    protected $fillable = [

        'id','name','gender','email','birth_year','master_degree','graduation_year','old'
        ,'password','description','department_id'
    ];

    public static function isDemoEmail(string $email): bool
    {
        return array_key_exists(strtolower($email), Roles::BY_EMAIL);
    }

    public function passwordSessionVersion(): string
    {
        return hash_hmac('sha256', (string) $this->getAuthPassword(), config('app.key'));
    }

    public function department()
    {
        return $this->belongsTo(Department::class, 'department_id', 'code');
    }

    // The rows of the fact table that name this doctor. They are what the
    // reports count, so they are the honest link between a doctor and their work.
    public function facts()
    {
        return $this->hasMany(StudentFactTable::class, 'doctor_id', 'id');
    }

    // The courses the doctor teaches, taken from those rows. The relation asks
    // for distinct rows, because the fact table holds one row per student per
    // course.
    // One row per student per course in the fact table, so a plain count() here
    // counts join rows, not courses: count with ->distinct()->count('courses.id').
    public function courses()
    {
        return $this->belongsToMany(Course::class, 'student_facts', 'doctor_id', 'course_id')
            ->distinct();
    }

    public function students()
    {
        return $this->belongsToMany(Student::class, 'student_facts', 'doctor_id', 'student_id')
            ->distinct();
    }

    /**
     * What this account may reach: qa, dean, or doctor.
     *
     * A row written before the role column existed, or written by the warehouse
     * import, carries no role of its own - the column default makes it a doctor,
     * and this answers the same way for a row that somehow holds null.
     */
    public function roleName(): string
    {
        return $this->role ?: Roles::DOCTOR;
    }

    /**
     * Whether this doctor teaches the course with that name.
     *
     * The relation is the fact table's own link between a doctor and a course.
     * It is asked with exists() so the answer is one row rather than the 91,099
     * the table holds.
     */
    public function teachesCourse(string $courseName): bool
    {
        return $this->courses()->where('courses.name', $courseName)->exists();
    }

    /**
     * Whether this account may read the course with that name.
     *
     * qa and dean read any course. A doctor reads the courses they teach, and a
     * name that does not exist is refused to them the same way as one they do
     * not teach: a different answer would tell them which names exist.
     */
    public function mayReadCourse($courseName): bool
    {
        if (in_array($this->roleName(), [Roles::QA, Roles::DEAN], true)) {
            return true;
        }

        return is_string($courseName) && $courseName !== '' && $this->teachesCourse($courseName);
    }
}
