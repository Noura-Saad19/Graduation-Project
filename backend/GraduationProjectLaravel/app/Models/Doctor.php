<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class Doctor extends Model
{
    use HasApiTokens, HasFactory, Notifiable;

    // The doctors table is keyed by DrID, a double, and carries no created_at
    // or updated_at columns. Eloquent assumed an "id" column and timestamps, so
    // saving a doctor it had fetched updated "where id = null" - nothing - and
    // tried to write two columns that are not there. A token hangs off this
    // model's key, so the key has to be right before anything else works.
    protected $primaryKey = 'DrID';

    public $incrementing = false;

    protected $keyType = 'float';

    public $timestamps = false;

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
