<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/**
 * A student. The table is keyed by StudentID and carries no timestamps.
 *
 * Everything else about a student's record is a row in the fact table, so the
 * relations here go through it: a student has many fact rows, and the courses
 * they took are those rows' courses.
 */
class Student extends Model
{
    protected $table = 'students';

    protected $primaryKey = 'StudentID';

    public $incrementing = false;

    protected $keyType = 'int';

    public $timestamps = false;

    protected $fillable = ['StudentID', 'FirstName', 'LastName', 'FullName', 'Gender', 'GPA', 'E-mail'];

    public function facts()
    {
        return $this->hasMany(studentfacttable::class, 'StudentID', 'StudentID');
    }

    // One row per student per course in the fact table, so a plain count() here
    // counts join rows, not courses: count with ->distinct()->count('courses.CID').
    public function courses()
    {
        return $this->belongsToMany(course::class, 'studentfacttables', 'StudentID', 'CourseID')
            ->distinct();
    }

    public function doctors()
    {
        return $this->belongsToMany(Doctor::class, 'studentfacttables', 'StudentID', 'DoctorID')
            ->distinct();
    }
}
