<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/**
 * One of the faculty's five departments.
 *
 * The key is Dep_code, not id, and the table carries no timestamps. Courses,
 * doctors and teaching assistants each name their department in a column of
 * their own, so the relations below are plain belongsTo/hasMany on those columns
 * rather than a pivot table.
 */
class Department extends Model
{
    protected $table = 'departments';

    protected $primaryKey = 'Dep_code';

    public $incrementing = false;

    protected $keyType = 'int';

    public $timestamps = false;

    protected $fillable = ['Dep_code', 'DepartementName'];

    public function doctors()
    {
        return $this->hasMany(Doctor::class, 'DepartmentID', 'Dep_code');
    }

    public function teachingAssistants()
    {
        return $this->hasMany(TeachingAssistant::class, 'DepartmentID', 'Dep_code');
    }

    public function courses()
    {
        return $this->hasMany(Course::class, 'DeptCode', 'Dep_code');
    }
}
