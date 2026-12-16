<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** One line of an uploaded sheet, kept with the reason it was refused. */
class ImportRow extends Model
{
    public const ACCEPTED = 'accepted';
    public const REJECTED = 'rejected';

    protected $fillable = ['batch_id', 'line', 'status', 'reason', 'payload'];

    protected $casts = ['payload' => 'array'];

    public function batch()
    {
        return $this->belongsTo(ImportBatch::class, 'batch_id');
    }
}
