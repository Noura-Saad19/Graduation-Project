# The per-year reports: one address each

The three reports answered one year at a time used to be eighteen endpoints,
six per report - `Year2017` to `Year2022`, `AverageYear2017` to
`AverageYear2022`, `FailedStudent2017` to `FailedStudent2022`. A new year meant
three routes, three methods and a page. Each report is one endpoint now, with
the year in the address, and the answer names its fields after what they hold
instead of after the year, so one page reads every year.

## The addresses

| was | is |
|---|---|
| `GET /api/Reports/Year2017` … `GET /api/Reports/Year2022` | `GET /api/Reports/year/{year}` |
| `GET /api/Reports/AverageYear2017` … `GET /api/Reports/AverageYear2022` | `GET /api/Reports/average-year/{year}` |
| `GET /api/Reports/FailedStudent2017` … `GET /api/Reports/FailedStudent2022` | `GET /api/Reports/failed-students/{year}` |

`{year}` is four digits. The warehouse covers **2017 to 2022**: the range is
`Reports::FIRST_YEAR` and `Reports::LAST_YEAR` in
`app/Http/Controllers/Report/Reports.php`, and the front end keeps the same two
numbers in `frontend/src/reports.js`. A year outside the range is answered with
**404**:

```json
{
  "status": 404,
  "message": "There is no report for the year 2023. The reports cover 2017 to 2022."
}
```

A year inside the range that holds no rows is still a 200 - an empty page with
`total: 0`. The year exists; the students do not.

The eighteen old addresses are gone, not aliased: they answer 404.

## The answers

### `GET /api/Reports/year/2019?page=1&per_page=50`

```json
{
  "status": 200,
  "year": 2019,
  "rows": [
    {
      "course_name": "Algorithms",
      "year": 2019,
      "student_performance": 61.5,
      "ta_performance": 72,
      "dr_performance": 80
    }
  ],
  "total": 1,
  "page": 1,
  "per_page": 50,
  "last_page": 1
}
```

| field | was | holds |
|---|---|---|
| `rows` | `Year2017` … `Year2022` | the page of rows for the year in the address |
| `student_performance` | `StudentPerformanceIn2017` … | `year_work + final_work`, the student's mark out of 100 |
| `ta_performance` | `TAPerformanceIn2017` … | `ta_score * 100`, the teaching assistant's score as a percentage |
| `dr_performance` | `DRPerformanceIn2017` … | `doctor_score * 100`, the doctor's score as a percentage |
| `year` (top level) | - | the year the answer is for, the one from the address |

### `GET /api/Reports/average-year/2019`

```json
{
  "status": 200,
  "year": 2019,
  "totals": [
    {"dr_score": 80, "ta_score": 72, "year": 2019}
  ]
}
```

| field | was | holds |
|---|---|---|
| `totals` | `AverageYear2017` … `AverageYear2022` | the one average row for the year |
| `dr_score` | `DRScore` | `AVG(doctor_score) * 100` for the year |
| `ta_score` | `TAScore` | `AVG(ta_score) * 100` for the year |

### `GET /api/Reports/failed-students/2019?page=1&per_page=50`

```json
{
  "status": 200,
  "year": 2019,
  "students": [
    {
      "full_name": "Aya Hassan",
      "final_grade": 42,
      "course_name": "Algorithms",
      "year": 2019,
      "credit_hours": 3
    }
  ],
  "total": 1,
  "page": 1,
  "per_page": 50,
  "last_page": 1
}
```

| field | was | holds |
|---|---|---|
| `students` | `Students` | the page of students who scored under 50 in the year |
| `final_grade` | `FinalGrade` | `final_work + year_work`, the mark that put them under 50 |

`FinalGrade` was renamed in the QA report too (`GET /api/Reports/QaReport`):
it is the same number under the same name, and one report keeping the old
spelling would be the same inconsistency in a different place.

## What did not change

- **The numbers.** Same tables, same joins, same arithmetic, same values. What
  changed is the alias of each computed column and the key each answer arrives
  under.
- **The paging.** `page`, `per_page`, `total` and `last_page` are where they
  were, still top level, still 1 to 200 rows a page with 50 as the default.
- **The guard.** The three routes sit in the same `role:qa,dean` group as the
  rest of the college reports, behind `auth:sanctum`.
- **The other reports.** `QaReport`, `DeanReport`, `StudentFailed` (the count of
  failures per course across every year) and the doctor reports are untouched,
  apart from the one field name noted above.
- **The fields that never carried a year** keep their names: `course_name`,
  `year`, `credit_hours`, `full_name`, the dean report's `AverageOfGrades` and
  the all-years count's `NoStudentsFailed`.

## The pages

| was | is |
|---|---|
| `/Reports/Year2017` … `/Reports/Year2022` (six files) | `/Reports/Year/{year}` - `YearReport`, one component, the year from the address |
| `/Reports/FailedStudent2017` … `/Reports/FailedStudent2022` (six files) | `/Reports/FailedStudents/{year}` - `FailedStudentsReport`, one component |

The six `Year20xx.js` files were already thin wrappers around `YearReport`; the
six `FailedStudent20xx.js` files were six copies of one page. All twelve are
gone, and `App.js` routes the two addresses above. There was never a separate
average-year page: the year page reads both the rows and the average.

The QA dashboard's report cards (`Reports/QA.js`) are drawn from
`REPORT_YEARS` now instead of twelve copies of the same card, which is also
where the card for 2022 used to point at 2020's page.

## Files

Backend (`backend/GraduationProjectLaravel`):

- `routes/api.php` - the eighteen routes become three.
- `app/Http/Controllers/Report/Reports.php` - the eighteen methods become
  `year`, `averageYear` and `failedStudents`; the year range and the 404 live
  here; the computed columns are aliased for what they hold.
- `app/Http/Resources/YearPerformanceRowResource.php`,
  `AverageYearRowResource.php`, `FailedStudentRowResource.php`,
  `QaReportRowResource.php` - the new field names.
- `tests/Feature/YearReportTest.php` (new) - the three routes, a year in range,
  a year out of range, a year with no rows, no token, a doctor's token, the old
  addresses, and no field named after a year.
- `tests/Feature/RoleAccessTest.php` - the paths it refuses a doctor.

Frontend (`frontend/src`):

- `reports.js` (new) - the year range, and `isReportYear`.
- `Reports/YearReport.js` - the new addresses and field names, and
  `YearReportPage` for the route that carries the year.
- `Reports/FailedStudentsReport.js` (new) - the failing-students page, one
  component, and `FailedStudentsReportPage`.
- `Reports/YearReport.test.js`, `Reports/FailedStudentsReport.test.js` (new) -
  the year reaches the address, the answer is read by its new names, an error
  says so.
- `Reports/QAReport.js` - `final_grade`.
- `Reports/QA.js` - the cards come from the year list; the 2022 card points at
  2022.
- `App.js` - two routes instead of twelve.
- deleted: `Reports/Year2017.js` … `Year2022.js`, `Reports/FailedStudent2017.js`
  … `FailedStudent2022.js`.

## Checking it

```sh
cd backend/GraduationProjectLaravel
php artisan test --filter=YearReportTest     # sqlite in memory, no warehouse needed
php artisan test                             # the rest of the suite
```

```sh
cd frontend
CI=true npm test                             # 7 tests in 3 suites
npm run build
```

By hand, with the API running and a `qa` or `dean` account signed in:

```sh
curl -i -b cookies.txt http://localhost:8000/api/Reports/year/2019
curl -i -b cookies.txt http://localhost:8000/api/Reports/year/2023   # 404
curl -i -b cookies.txt http://localhost:8000/api/Reports/Year2019    # 404
```

Then open `/Reports/Year/2019` and `/Reports/FailedStudents/2019` in the page
and check the numbers against the old pages' numbers for the same year.
