<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Notifications\Notifiable;

class Course extends Model
{
    use HasFactory,Notifiable;

    // The table has no created_at or updated_at columns.
    protected $primaryKey = 'id';

    public $incrementing = false;

    protected $keyType = 'int';

    public $timestamps = false;

    protected $fillable = [
        'id','name','department_code','credit_hours','hours_needed','is_elective','is_recorded'
    ];

    public function department()
    {
        return $this->belongsTo(Department::class, 'department_code', 'code');
    }

    // One row per student per course in the fact table, so a plain count() here
    // counts join rows, not courses: count with ->distinct()->count('courses.id').
    public function doctors()
    {
        return $this->belongsToMany(Doctor::class, 'student_facts', 'course_id', 'doctor_id')
            ->distinct();
    }

    // One row per student per course in the fact table, so a plain count() here
    // counts join rows, not courses: count with ->distinct()->count('courses.id').
    public function assistants()
    {
        return $this->belongsToMany(TeachingAssistant::class, 'student_facts', 'course_id', 'ta_id')
            ->distinct();
    }

    public function students()
    {
        return $this->belongsToMany(Student::class, 'student_facts', 'course_id', 'student_id')
            ->distinct();
    }

    public function facts()
    {
        return $this->hasMany(StudentFactTable::class, 'course_id', 'id');
    }
}
