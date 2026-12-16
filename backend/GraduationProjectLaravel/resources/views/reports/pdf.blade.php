<!DOCTYPE html>
<html lang="{{ $locale }}" dir="{{ $locale === 'ar' ? 'rtl' : 'ltr' }}">
<head>
    <meta charset="utf-8">
    <title>{{ $title }}</title>
    <style>
        /* mPDF ships DejaVu, which draws both the Latin and the Arabic of a
           bilingual report, and shapes the Arabic itself. */
        body { font-family: dejavusans, sans-serif; color: #1c2233; font-size: 9pt; }
        header { border-bottom: 1px solid #c9cfdd; padding-bottom: 6px; margin-bottom: 10px; }
        h1 { font-size: 14pt; margin: 0 0 3px; }
        .meta { color: #5b6479; font-size: 8pt; }

        table { width: 100%; border-collapse: collapse; }
        thead th {
            background-color: #5C66D0;
            color: #ffffff;
            font-weight: bold;
            padding: 5px 6px;
            border: 1px solid #4d56b8;
        }
        tbody td { padding: 4px 6px; border: 1px solid #d7dbe6; }
        tbody tr:nth-child(even) td { background-color: #f5f6fa; }
    </style>
</head>
<body>
    <header>
        <h1>{{ $title }}</h1>
        <div class="meta">
            Graduation Project &middot; {{ __('reports.printed') }} {{ $printedAt->format('Y-m-d H:i') }}
            &middot; {{ $shown }} / {{ $total }} {{ __('reports.rows') }}
            @if ($shown < $total)
                &middot; {{ __('reports.first_rows', ['shown' => $shown, 'total' => $total]) }}
            @endif
        </div>
    </header>

    <table>
        <thead>
        <tr>
            @foreach ($columns as $key => $label)
                <th>{{ __('reports.column.'.$key) !== 'reports.column.'.$key ? __('reports.column.'.$key) : $label }}</th>
            @endforeach
        </tr>
        </thead>
        <tbody>
        @forelse ($rows as $row)
            <tr>
                @foreach (array_keys($columns) as $key)
                    @php($value = is_object($row) ? ($row->{$key} ?? '') : ($row[$key] ?? ''))
                    <td>{{ is_numeric($value) ? (0 + $value) : $value }}</td>
                @endforeach
            </tr>
        @empty
            <tr>
                <td colspan="{{ count($columns) }}">{{ __('reports.no_rows') }}</td>
            </tr>
        @endforelse
        </tbody>
    </table>
</body>
</html>
