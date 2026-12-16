<?php

namespace App\Http\Controllers\Report;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Mpdf\Mpdf;
use Mpdf\Output\Destination;
use PhpOffice\PhpSpreadsheet\Spreadsheet;
use PhpOffice\PhpSpreadsheet\Writer\Xlsx;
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
    /**
     * How many rows a PDF holds. dompdf is slow with a long table, and a printed
     * report nobody can read past the tenth page is not worth the wait.
     */
    public const PDF_ROWS = 300;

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

    /**
     * The report as a real .xlsx workbook.
     *
     * One sheet, the same rows and the same column order as the CSV, a frozen
     * header row and a column width wide enough for a name: the file is meant to
     * be opened and worked in, not just read.
     */
    public function xlsx(Request $request, string $report, $year = null)
    {
        $payload = $this->reports->exportPayload($report, $year, $request);

        if ($payload === null) {
            abort(404, 'There is no such report.');
        }

        $book = new Spreadsheet();
        $sheet = $book->getActiveSheet();
        $sheet->setTitle(mb_substr($payload['title'], 0, 31));

        $column = 1;
        foreach ($payload['columns'] as $label) {
            $sheet->setCellValueByColumnAndRow($column, 1, $label);
            $sheet->getColumnDimensionByColumn($column)->setWidth(max(12, mb_strlen($label) + 4));
            $column++;
        }

        $sheet->getStyle('A1:'.$sheet->getHighestColumn().'1')->getFont()->setBold(true);

        $row = 2;
        foreach ($payload['rows'] as $item) {
            $column = 1;
            foreach (array_keys($payload['columns']) as $key) {
                $value = is_object($item) ? ($item->{$key} ?? null) : ($item[$key] ?? null);
                $sheet->setCellValueByColumnAndRow($column, $row, is_numeric($value) ? 0 + $value : $value);
                $column++;
            }
            $row++;
        }

        $sheet->freezePane('A2');

        return response()->streamDownload(function () use ($book) {
            (new Xlsx($book))->save('php://output');
        }, $this->fileName($report, $year, 'xlsx'),
            ['Content-Type' => 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet']);
    }

    /**
     * The report as a PDF the server makes, not the browser.
     *
     * It is here for the case a file has to exist without a reader pressing
     * print: an attachment, a scheduled job, a download link.
     *
     * mPDF, not dompdf: dompdf has no Arabic shaping and no per-glyph font
     * fallback, so an Arabic heading came out with its letters unjoined and
     * reversed, and Latin text in the same document came out as empty boxes. It
     * was rendered and looked at before it was replaced. mPDF joins the Arabic,
     * keeps the right-to-left order, and draws Latin in the same line, which is
     * what a bilingual report needs.
     */
    public function pdf(Request $request, string $report, $year = null)
    {
        $payload = $this->reports->exportPayload($report, $year, $request);

        if ($payload === null) {
            abort(404, 'There is no such report.');
        }

        $locale = in_array($request->query('lang'), ['ar', 'en'], true)
            ? $request->query('lang')
            : app()->getLocale();

        // The labels a file carries are read in the language it was asked for,
        // so a PDF can be handed to someone who reads Arabic.
        app()->setLocale($locale);

        // A PDF is a readable summary, not the whole table: the first PDF_ROWS
        // rows and a line that says how many the workbook holds. The CSV and the
        // workbook are the complete files.
        $rows = array_slice($payload['rows'], 0, self::PDF_ROWS);

        $html = view('reports.pdf', [
            'title' => trans('reports.title.' . $report, ['year' => $year]),
            'columns' => $payload['columns'],
            'rows' => $rows,
            'shown' => count($rows),
            'total' => count($payload['rows']),
            'printedAt' => now(),
            'locale' => $locale,
        ])->render();

        // mPDF writes its working files somewhere; a fresh checkout has no such
        // directory, and a missing one is a 500 rather than a message.
        $tempDir = storage_path('app/mpdf');
        if (! is_dir($tempDir)) {
            mkdir($tempDir, 0775, true);
        }

        $pdf = new Mpdf([
            'format' => 'A4-L',
            'directionality' => $locale === 'ar' ? 'rtl' : 'ltr',
            'tempDir' => $tempDir,
            'margin_top' => 12,
            'margin_bottom' => 12,
        ]);

        $pdf->WriteHTML($html);

        return response($pdf->Output($this->fileName($report, $year, 'pdf'), Destination::STRING_RETURN), 200, [
            'Content-Type' => 'application/pdf',
            'Content-Disposition' => 'attachment; filename="' . $this->fileName($report, $year, 'pdf') . '"',
        ]);
    }

    private function fileName(string $report, $year, string $extension = 'csv'): string
    {
        return trim($report . '-' . ($year ?? 'all'), '-') . '.' . $extension;
    }
}
