<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/**
 * One upload of the faculty's sheet: what came in, and how much of it was taken.
 *
 * A batch exists so a preview can be looked at before anything is written, and
 * so the rows that were refused can be handed back with the reason for each.
 */
class ImportBatch extends Model
{
    public const PREVIEWED = 'previewed';
    public const COMMITTED = 'committed';
    public const FAILED = 'failed';

    protected $fillable = [
        'file_name', 'status', 'rows_total', 'rows_accepted', 'rows_rejected', 'created_by',
    ];

    public function rows()
    {
        return $this->hasMany(ImportRow::class, 'batch_id');
    }

    public function rejected()
    {
        return $this->rows()->where('status', ImportRow::REJECTED);
    }
}
