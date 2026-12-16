<?php

namespace App\Http\Controllers\Report;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\StreamedResponse;

/**
 * A report as a file: CSV for a spreadsheet, and a print view for a PDF.
 *
 * No spreadsheet or PDF library is installed, and adding one would mean a
 * composer install on the host that serves the site. So the file is CSV with a
 * UTF-8 byte order mark - which Excel opens with the Arabic and the accents
 * intact - and the PDF is the browser's own "Save as PDF" over a page styled for
 * A4. Both read the report through the controller that answers it, so a file can
 * never say something the page does not.
 */
class ReportExportController extends Controller
{
    public function __construct(private Reports $reports)
    {
    }

    /**
     * The report as a CSV file.
     *
     * The name carries the report and the year so a folder of downloads stays
     * readable, and the rows are streamed: the largest report is 25,000 rows,
     * which does not belong in memory to be handed to a response.
     */
    public function csv(Request $request, string $report, $year = null): StreamedResponse
    {
        $payload = $this->reports->exportPayload($report, $year, $request);

        if ($payload === null) {
            abort(404, 'There is no such report.');
        }

        $name = $this->fileName($report, $year);

        return response()->streamDownload(function () use ($payload) {
            $out = fopen('php://output', 'w');

            // Excel reads a CSV in the machine's own encoding unless the file
            // says otherwise; these three bytes say UTF-8.
            fwrite($out, "\xEF\xBB\xBF");

            fputcsv($out, array_values($payload['columns']));

            foreach ($payload['rows'] as $row) {
                $values = [];

                foreach (array_keys($payload['columns']) as $key) {
                    $values[] = is_object($row) ? ($row->{$key} ?? '') : ($row[$key] ?? '');
                }

                fputcsv($out, $values);
            }

            fclose($out);
        }, $name, ['Content-Type' => 'text/csv; charset=UTF-8']);
    }

    /**
     * The report as a page laid out for paper.
     *
     * It is answered as HTML, not as a PDF file: the reader's browser turns it
     * into one with "Save as PDF", which keeps the fonts the site already loads
     * and needs nothing installed on the server.
     */
    public function print(Request $request, string $report, $year = null)
    {
        $payload = $this->reports->exportPayload($report, $year, $request);

        if ($payload === null) {
            abort(404, 'There is no such report.');
        }

        return response()->view('reports.print', [
            'title' => $payload['title'],
            'columns' => $payload['columns'],
            'rows' => $payload['rows'],
            'printedAt' => now(),
        ]);
    }

    private function fileName(string $report, $year): string
    {
        return trim($report . '-' . ($year ?? 'all'), '-') . '.csv';
    }
}
