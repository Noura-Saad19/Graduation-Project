<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Notifications\Notifiable;

class Doctor extends Model
{
    use HasFactory, Notifiable;

    // The doctors table is keyed by DrID, which is an auto-incrementing integer
    // since the migration that changed it from a double the data load had to
    // assign by hand. It also has no created_at or updated_at columns, so
    // Eloquent must not write them.
    protected $primaryKey = 'DrID';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = false;

//    protected $connection = 'sqlsrv2';
//    protected $table='doctors';
    protected $fillable = [

        'DrID','DrName','Gender','email','BirthYear','MasterDegree','GraduationYear','old'
        ,'password','Description'
    ];
}
