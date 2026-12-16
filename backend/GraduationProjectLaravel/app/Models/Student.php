<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/**
 * A student. The table is keyed by id and carries no timestamps.
 *
 * Everything else about a student's record is a row in the fact table, so the
 * relations here go through it: a student has many fact rows, and the courses
 * they took are those rows' courses.
 */
class Student extends Model
{
    protected $table = 'students';

    protected $primaryKey = 'id';

    public $incrementing = false;

    protected $keyType = 'int';

    public $timestamps = false;

    protected $fillable = ['id', 'first_name', 'last_name', 'full_name', 'gender', 'gpa', 'email'];

    public function facts()
    {
        return $this->hasMany(StudentFactTable::class, 'student_id', 'id');
    }

    // One row per student per course in the fact table, so a plain count() here
    // counts join rows, not courses: count with ->distinct()->count('courses.id').
    public function courses()
    {
        return $this->belongsToMany(Course::class, 'student_facts', 'student_id', 'course_id')
            ->distinct();
    }

    public function doctors()
    {
        return $this->belongsToMany(Doctor::class, 'student_facts', 'student_id', 'doctor_id')
            ->distinct();
    }
}
