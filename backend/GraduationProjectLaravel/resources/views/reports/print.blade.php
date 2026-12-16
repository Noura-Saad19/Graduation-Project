<!DOCTYPE html>
<html lang="en" dir="ltr">
<head>
    <meta charset="utf-8">
    <title>{{ $title }}</title>
    <style>
        /* Paper, not a screen: the reader prints this page or saves it as a PDF
           and nothing else is drawn. */
        @@page { size: A4 landscape; margin: 12mm; }

        body {
            font-family: "DejaVu Sans", "Segoe UI", Arial, sans-serif;
            color: #1c2233;
            margin: 0;
            font-size: 10pt;
        }

        header { margin-bottom: 8mm; border-bottom: 1px solid #c9cfdd; padding-bottom: 3mm; }
        h1 { font-size: 15pt; margin: 0 0 1mm; }
        .meta { color: #5b6479; font-size: 8.5pt; }

        table { width: 100%; border-collapse: collapse; }
        thead th {
            text-align: left;
            background: #5C66D0;
            color: #fff;
            font-weight: 600;
            padding: 2mm 2mm;
            border: 1px solid #4d56b8;
        }
        tbody td { padding: 1.6mm 2mm; border: 1px solid #d7dbe6; }
        tbody tr:nth-child(even) td { background: #f5f6fa; }
        td.num { text-align: right; }

        /* A row that falls between two sheets is unreadable on paper. */
        tr { page-break-inside: avoid; }
        thead { display: table-header-group; }

        .no-print { margin-top: 6mm; color: #5b6479; font-size: 8.5pt; }

        @@media print {
            .no-print { display: none; }
        }
    </style>
</head>
<body>
    <header>
        <h1>{{ $title }}</h1>
        <div class="meta">
            Graduation Project &middot; printed {{ $printedAt->format('Y-m-d H:i') }} &middot;
            {{ count($rows) }} {{ count($rows) === 1 ? 'row' : 'rows' }}
        </div>
    </header>

    <table>
        <thead>
        <tr>
            @foreach ($columns as $label)
                <th>{{ $label }}</th>
            @endforeach
        </tr>
        </thead>
        <tbody>
        @forelse ($rows as $row)
            <tr>
                @foreach (array_keys($columns) as $key)
                    @php($value = is_object($row) ? ($row->{$key} ?? '') : ($row[$key] ?? ''))
                    <td class="{{ is_numeric($value) ? 'num' : '' }}">{{ is_numeric($value) ? (0 + $value) : $value }}</td>
                @endforeach
            </tr>
        @empty
            <tr>
                <td colspan="{{ count($columns) }}">This report has no rows.</td>
            </tr>
        @endforelse
        </tbody>
    </table>

    <p class="no-print">
        To keep this, print it (Ctrl+P) and choose "Save as PDF" as the printer.
    </p>
</body>
</html>
