<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Notifications\Notifiable;

class Exam extends Model
{
    use HasFactory, Notifiable;

    // The table has no created_at or updated_at columns.
    public $timestamps = false;

    protected $fillable = [
        'id','exam_level','exam_type'
    ];
}
