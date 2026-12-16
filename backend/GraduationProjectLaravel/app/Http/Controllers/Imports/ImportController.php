<?php

namespace App\Http\Controllers\Imports;

use App\Http\Controllers\Controller;
use App\Imports\StudentFactImport;
use App\Models\ImportBatch;
use Illuminate\Http\Request;

/**
 * Bringing the faculty's own sheet in.
 *
 * Two calls, in this order: a preview that writes nothing and answers with the
 * counts and every refused line, then a commit of the batch that preview
 * produced. A commit re-reads the stored batch, so what is written is exactly
 * what the preview showed.
 */
class ImportController extends Controller
{
    /** Read the sheet, record what would happen, write nothing. */
    public function preview(Request $request)
    {
        $request->validate([
            'file' => 'required|file|mimes:xlsx,xls,csv|max:10240',
        ]);

        $file = $request->file('file');
        $import = new StudentFactImport($file->getRealPath(), $file->getClientOriginalName());
        $plan = $import->plan();
        $batch = $import->record(ImportBatch::PREVIEWED, $plan, optional($request->user())->id);

        return response()->json([
            'status' => 200,
            'batch' => [
                'id' => $batch->id,
                'file_name' => $batch->file_name,
                'rows_total' => $batch->rows_total,
                'rows_accepted' => $batch->rows_accepted,
                'rows_rejected' => $batch->rows_rejected,
            ],
            'rejections' => array_slice($plan['rejections'], 0, 100),
        ]);
    }

    /** Write the batch the preview produced, or nothing at all. */
    public function commit(Request $request, $batch)
    {
        $record = ImportBatch::findOrFail($batch);

        if ($record->status !== ImportBatch::PREVIEWED) {
            return response()->json([
                'status' => 409,
                'message' => 'This batch was already ' . $record->status . '.',
            ], 409);
        }

        $import = new StudentFactImport('', $record->file_name);
        $import->commit($record);

        return response()->json([
            'status' => 200,
            'batch' => [
                'id' => $record->id,
                'status' => $record->fresh()->status,
                'rows_accepted' => $record->rows_accepted,
                'rows_rejected' => $record->rows_rejected,
            ],
        ]);
    }
}
