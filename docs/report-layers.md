# One report, three layers

The reports in `App\Http\Controllers\Report\Reports` were each a method that
built its own SQL, worked out its own paging and shaped its own answer. The QA
report is the first one split up, as the model for the rest:

| what | where |
|---|---|
| the SQL and the paging | `App\Queries\QaReportQuery` |
| what the request may carry | `App\Http\Requests\QaReportRequest` |
| the shape of the answer | `App\Http\Resources\QaReportResource` |
| which report was asked for | `Reports::QaReport`, four lines and no SQL |

```php
public function QaReport(QaReportRequest $request, QaReportQuery $query)
{
    return new QaReportResource($query->paginate($request->page(), $request->perPage()));
}
```

## The answer did not change

Same keys, same values, same order:

```json
{"status": 200, "Students": [...], "total": 25000, "page": 1, "per_page": 50, "last_page": 500}
```

`QaReportResource` sets `public static $wrap = null` so the resource answers at
the top level, the way the controller used to: a `data` wrapper would have been
a change to every page that reads this report.

The paging is as forgiving as it was: `per_page` is pulled into 1..200, a page
below 1 is the first page, and a value that is not a number is the default. That
happens in `QaReportRequest::prepareForValidation`, before the rules look at it,
so a caller that sends nothing or sends nonsense gets the page it always got -
and the rules then describe what the query is actually given. `QaReportQuery`
holds the 1..200 bound again, so a caller that is not the request cannot ask for
the whole table in one answer.

## What was measured

Measured on the same generated warehouse, both versions, same box, same
database: 30,000 rows in `student_facts`, 25,000 of them under the pass mark, so
the report is the size its own comment says it is. SQLite rather than MariaDB,
so the milliseconds are this box's and not a server's; the comparison is the
point, not the absolute number.

| | before (main) | after |
|---|---|---|
| `QaReport` in the controller | 35 lines, 2 statements of SQL | 12 lines, 0 SQL |
| `Reports.php` | 412 lines, 10 `DB::select` calls | 387 lines, 8 |
| statements the report runs per request | 2 (count, then the page) | 2 |
| page 1, 50 rows, median of 30 requests | 18.41 / 18.00 / 17.44 ms | 17.74 / 18.09 / 18.08 ms |
| page 3, 200 rows, median of 30 requests | 22.06 / 21.71 / 21.35 ms | 22.67 / 20.40 / 20.81 ms |
| the answer itself | - | byte for byte the same, 39,110 bytes on a 200-row page |

The three figures on each timing row are three separate runs of the same
measurement: the spread between runs is larger than the difference between the
two versions, in both directions. Splitting the method did not make the report
slower or faster, which is what the identical SQL predicts - the work is the
same two statements, and what changed is how many objects hold it.

To measure it again on a real warehouse, with a signed-in `qa` account and the
application's own database in `.env`:

```sh
php artisan tinker
```

```php
$t = microtime(true);
app(App\Queries\QaReportQuery::class)->paginate(1, 50);
echo round((microtime(true) - $t) * 1000, 2), " ms\n";
```

That times the query and the paging alone. To time the whole request, ask the
endpoint with `curl -w '%{time_total}\n'` against the running API.

## Doing the next report

1. Move the SQL and the paging into `App\Queries\<Report>Query`, returning a
   `LengthAwarePaginator` (`Illuminate\Pagination\LengthAwarePaginator`) so the
   page arithmetic - `total`, `last_page`, the offset - lives with the query and
   not in the controller.
2. Move the input into `App\Http\Requests\<Report>Request`, normalizing in
   `prepareForValidation` when the endpoint has always been forgiving.
3. Move the answer into `App\Http\Resources\<Report>Resource`, with
   `public static $wrap = null`, and keep the row resource it already uses.
4. Leave the controller a line or two, and leave the answer byte for byte the
   same: `tests/Feature/QaReportTest` is the shape of the test that holds it -
   the exact top-level keys, one row field by field, the paging, the forgiving
   values, and the empty report.

The eight reports still in the controller are `DeanReport`, `year`,
`averageYear`, `StudentFailed`, `failedStudents`, `getAllCourses`,
`getScoreBySpecificCourse`, `DoctorReport`, `DoctorReport2` and `DoctorReport3`;
the per-year three share private helpers (`yearPerformance`,
`failedStudentsOfYear`, `pageWindow`, `pageMeta`) that would go to a query class
each, and the shared ones with them.
