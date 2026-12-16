<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/**
 * A teaching assistant: one department, and the courses they help teach, which
 * are the fact rows that name them.
 */
class TeachingAssistant extends Model
{
    protected $table = 'teacherassistants';

    protected $primaryKey = 'TAID';

    public $incrementing = false;

    protected $keyType = 'int';

    public $timestamps = false;

    protected $fillable = ['TAID', 'TAName', 'Gender', 'Email', 'BirthYear', 'GraduationYear', 'OfficeHours', 'DepartmentID'];

    public function department()
    {
        return $this->belongsTo(Department::class, 'DepartmentID', 'Dep_code');
    }

    public function facts()
    {
        return $this->hasMany(studentfacttable::class, 'TAID', 'TAID');
    }

    // One row per student per course in the fact table, so a plain count() here
    // counts join rows, not courses: count with ->distinct()->count('courses.CID').
    public function courses()
    {
        return $this->belongsToMany(course::class, 'studentfacttables', 'TAID', 'CourseID')
            ->distinct();
    }
}
