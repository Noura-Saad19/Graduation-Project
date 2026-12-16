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

    // The table has no created_at or updated_at columns.
    public $timestamps = false;
    // The import writes whole rows, so every column it fills has to be here.
    protected $fillable = [
        'student_id','course_id','department_code','doctor_id','exam_id','time_id',
        'group_id','ta_id','location_id','ta_score','doctor_score','year_work',
        'final_work','course_success','attendance_percentage',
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
