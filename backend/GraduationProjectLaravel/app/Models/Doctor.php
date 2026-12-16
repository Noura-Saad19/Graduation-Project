<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class Doctor extends Model
{
    use HasApiTokens, HasFactory, Notifiable;

    // The doctors table is keyed by DrID, an auto-incrementing integer since the
    // migration that changed it from a double the data load had to assign by
    // hand, and it has no created_at or updated_at columns. All four of these
    // matter: without the key, Eloquent assumed an "id" column and saving a
    // fetched doctor updated "where id = null", which changed nothing; without
    // the timestamps flag it tried to write two columns that are not there; and
    // a Sanctum token hangs off this key, so it has to be right.
    //
    // This block was declared twice when two branches that each added it were
    // merged, which is a fatal error rather than a last-one-wins.
    protected $primaryKey = 'DrID';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = false;

    // Never in an API response. The sign-in answer carries the whole doctor row,
    // and the password hash and the old plain-text field were going out with it.
    protected $hidden = ['password', 'old'];

//    protected $connection = 'sqlsrv2';
//    protected $table='doctors';
    protected $fillable = [

        'DrID','DrName','Gender','email','BirthYear','MasterDegree','GraduationYear','old'
        ,'password','Description'
    ];
}
