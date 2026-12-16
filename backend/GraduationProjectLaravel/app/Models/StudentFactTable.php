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
    protected $table = 'studentfacttables';
    protected $fillable = [
        'DoctorID','CourseID','TaScore'
    ];

    public function student()
    {
        return $this->belongsTo(Student::class, 'StudentID', 'StudentID');
    }

    public function course()
    {
        return $this->belongsTo(Course::class, 'CourseID', 'CID');
    }

    public function doctor()
    {
        return $this->belongsTo(Doctor::class, 'DoctorID', 'DrID');
    }

    public function assistant()
    {
        return $this->belongsTo(TeachingAssistant::class, 'TAID', 'TAID');
    }
}
