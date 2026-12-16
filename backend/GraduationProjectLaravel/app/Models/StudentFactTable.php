<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Notifications\Notifiable;

class StudentFactTable extends Model
{
    use HasFactory,Notifiable;
    // Named here because the class name no longer spells it: Eloquent would take
    // StudentFactTable apart into student_fact_tables, and every report reads
    // this table.
    protected $table = 'student_facts';
    protected $fillable = [
        'doctor_id','course_id','ta_score'
    ];

    public function student()
    {
        return $this->belongsTo(Student::class, 'student_id', 'id');
    }

    public function course()
    {
        return $this->belongsTo(Course::class, 'course_id', 'id');
    }

    public function doctor()
    {
        return $this->belongsTo(Doctor::class, 'doctor_id', 'id');
    }

    public function assistant()
    {
        return $this->belongsTo(TeachingAssistant::class, 'ta_id', 'id');
    }
}
