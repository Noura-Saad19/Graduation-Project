<?php

namespace App\Models;

use App\Support\Roles;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class Doctor extends Model
{
    use HasApiTokens, HasFactory, Notifiable;

    // The doctors table is keyed by DrID, an auto-incrementing integer since the
    // migration that changed it from a double the data load had to assign by
    // hand, and it has no created_at or updated_at columns. All four of these
    // matter: without the key, Eloquent assumed an "id" column and saving a
    // fetched doctor updated "where id = null", which changed nothing; without
    // the timestamps flag it tried to write two columns that are not there; and
    // a Sanctum token hangs off this key, so it has to be right.
    //
    // This block was declared twice when two branches that each added it were
    // merged, which is a fatal error rather than a last-one-wins.
    protected $primaryKey = 'DrID';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = false;

    // Never in an API response. The sign-in answer carries the whole doctor row,
    // and the password hash and the old plain-text field were going out with it.
    protected $hidden = ['password', 'old'];

//    protected $connection = 'sqlsrv2';
//    protected $table='doctors';
    // 'role' is deliberately not fillable: it decides what the account may
    // reach, so it must not be settable from a request body the way a name or
    // a degree is. It is written by the migration and by the warehouse import.

    protected $fillable = [

        'DrID','DrName','Gender','email','BirthYear','MasterDegree','GraduationYear','old'
        ,'password','Description','DepartmentID'
    ];

    public function department()
    {
        return $this->belongsTo(Department::class, 'DepartmentID', 'Dep_code');
    }

    // The rows of the fact table that name this doctor. They are what the
    // reports count, so they are the honest link between a doctor and their work.
    public function facts()
    {
        return $this->hasMany(studentfacttable::class, 'DoctorID', 'DrID');
    }

    // The courses the doctor teaches, taken from those rows. The relation asks
    // for distinct rows, because the fact table holds one row per student per
    // course.
    // One row per student per course in the fact table, so a plain count() here
    // counts join rows, not courses: count with ->distinct()->count('courses.CID').
    public function courses()
    {
        return $this->belongsToMany(course::class, 'studentfacttables', 'DoctorID', 'CourseID')
            ->distinct();
    }

    public function students()
    {
        return $this->belongsToMany(Student::class, 'studentfacttables', 'DoctorID', 'StudentID')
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
}
