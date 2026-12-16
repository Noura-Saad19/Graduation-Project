<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/**
 * A teaching assistant: one department, and the courses they help teach, which
 * are the fact rows that name them.
 *
 * The table is named explicitly because the class name says teaching_assistant
 * and the table is teacher_assistants.
 */
class TeachingAssistant extends Model
{
    protected $table = 'teacher_assistants';

    protected $primaryKey = 'id';

    public $incrementing = false;

    protected $keyType = 'int';

    public $timestamps = false;

    protected $fillable = ['id', 'name', 'gender', 'email', 'birth_year', 'graduation_year', 'office_hours', 'department_id'];

    public function department()
    {
        return $this->belongsTo(Department::class, 'department_id', 'code');
    }

    public function facts()
    {
        return $this->hasMany(StudentFactTable::class, 'ta_id', 'id');
    }

    // One row per student per course in the fact table, so a plain count() here
    // counts join rows, not courses: count with ->distinct()->count('courses.id').
    public function courses()
    {
        return $this->belongsToMany(Course::class, 'student_facts', 'ta_id', 'course_id')
            ->distinct();
    }
}
