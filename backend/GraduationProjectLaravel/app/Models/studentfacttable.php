<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Notifications\Notifiable;

class studentfacttable extends Model
{
    use HasFactory,Notifiable;
//    protected $table='studentfacttables';
    protected $fillable = [
        'DoctorID','CourseID','TaScore'
    ];

    public function student()
    {
        return $this->belongsTo(Student::class, 'StudentID', 'StudentID');
    }

    public function course()
    {
        return $this->belongsTo(course::class, 'CourseID', 'CID');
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
