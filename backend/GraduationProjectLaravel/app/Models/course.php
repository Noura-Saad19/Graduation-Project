<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Notifications\Notifiable;

class course extends Model
{
    use HasFactory,Notifiable;

    // The key is CID, and the table has no created_at or updated_at columns.
    protected $primaryKey = 'CID';

    public $incrementing = false;

    protected $keyType = 'int';

    public $timestamps = false;

    protected $fillable = [
        'CID','CourseName','DeptCode','CreditHours','HoursNeaded','isElective','isRecorded'
    ];

    public function department()
    {
        return $this->belongsTo(Department::class, 'DeptCode', 'Dep_code');
    }

    // One row per student per course in the fact table, so a plain count() here
    // counts join rows, not courses: count with ->distinct()->count('courses.CID').
    public function doctors()
    {
        return $this->belongsToMany(Doctor::class, 'studentfacttables', 'CourseID', 'DoctorID')
            ->distinct();
    }

    // One row per student per course in the fact table, so a plain count() here
    // counts join rows, not courses: count with ->distinct()->count('courses.CID').
    public function assistants()
    {
        return $this->belongsToMany(TeachingAssistant::class, 'studentfacttables', 'CourseID', 'TAID')
            ->distinct();
    }

    public function students()
    {
        return $this->belongsToMany(Student::class, 'studentfacttables', 'CourseID', 'StudentID')
            ->distinct();
    }

    public function facts()
    {
        return $this->hasMany(studentfacttable::class, 'CourseID', 'CID');
    }
}
