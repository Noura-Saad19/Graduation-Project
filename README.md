# Graduation-Project
Faculty Performance Analysis Unit System (FPAUS) is dedicated to analyze the performance of students, doctors, and teaching assistants to make it easier for the top management to be able to analyze faculty’s performance and extract insights to help making managerial decisions leading to improving the educational process inside the faculty. 

•	Tools Used For Project: 

1.	Python
o	Used Python to generate our data. 

2.	Using Analysis Services in SQL Server Management System
o	Used it to build SSAS Cube.
o	Generating Mining Structures Reports which are advanced reports to visualize the relationships inside our data and find common patterns.

3.	Figma
o	Using Figma to design our GUI Middleware.
o	Using Axios API From ReactJs to connect frontend to backend.

4.	Frontend
o	Used React JS to design the interfaces of the website as it contains many libraries that helped us in developing our interfaces.

5.	Backend 
o	Building backend using Laravel Framework to make our database connection and feed the charts in the dashboard with results of the queries.

6.	Middleware 
o	Used React Axios Api to connect our backend with frontend.

7.	Postman
o	Used it to test our system.


Website's Video
https://drive.google.com/file/d/1kbpcg1eVcSf-6y0KgBCfgsjF2yMSsLeQ/view?usp=sharing

## What it looks like

Three screens of the running application, taken against the data
`Dataset/generate.py` writes:

![The dashboard](docs/screenshots/dashboard.png)

*The quality office dashboard: the counts the warehouse holds and the averages
it computes.*

![Another report](docs/screenshots/qa-report.png)

*A report: the students who failed a course, by year.*

![The sign-in screen](docs/screenshots/login.png)

*The sign-in screen, where the front end starts.*

## Running it

The system is two halves: a Laravel API in `backend/GraduationProjectLaravel` and a
React front end in `frontend`. The API answers 55 report and dashboard queries
against a data warehouse; the front end draws them.

### What you need

- PHP 8.0 or newer with `pdo_mysql`, `mbstring`, `openssl` and `gd`
- Composer
- MariaDB 10.4+ (what this was developed and tested against)
- Node 16+ for the front end

### The API

```sh
cd backend/GraduationProjectLaravel
composer install
cp .env.example .env
php artisan key:generate
```

Point the database at an empty MariaDB schema in `.env`:

```dotenv
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=fpaus
DB_USERNAME=root
DB_PASSWORD=
```

Then create the tables:

```sh
php artisan migrate          # the app's own tables, plus the warehouse's ten
php artisan serve            # http://127.0.0.1:8000
```

The warehouse tables start empty: the repository carries no data. Generate it and
load it as described under [The data](#the-data).

### Sign-in tokens

`POST /api/login` answers with a token, and the front end sends it back as
`Authorization: Bearer <token>`. A token lasts a day: `SANCTUM_EXPIRATION` in
`.env` is its lifetime in minutes, and `null` goes back to tokens that never
expire. Once a token is past its lifetime the API answers 401, and the front end
drops it and sends the reader back to the sign-in screen. Signing out drops the
token of the machine that signed out, not the others.

The rows of expired tokens are removed by `sanctum:prune-expired --hours=24`,
which `app/Console/Kernel.php` schedules daily. A schedule only runs where the
scheduler does; on a host that is this line in cron:

```sh
* * * * * cd /path/to/backend/GraduationProjectLaravel && php artisan schedule:run >> /dev/null 2>&1
```

`SANCTUM_STATEFUL_DOMAINS` is left at its default, which covers localhost and the
application's own address. It only matters for cookie-based first-party sessions,
and this API authenticates with the bearer token.

### Who may call the API from a page

The API answers a browser from the origins listed in `FRONTEND_URL`, a
comma-separated list in `.env` with no trailing slashes. The default is the
development server (`http://localhost:3000`, `http://127.0.0.1:3000`) and the
demo build; a new deployment adds the address its front end is served from.
Anything else is given no CORS headers, so the browser throws the answer away.
A front end served from the API's own address needs no entry: it is not a
cross-origin request.

### The front end

```sh
cd frontend
npm install
REACT_APP_API_BASE=http://127.0.0.1:8000 npm start   # http://localhost:3000
```

`REACT_APP_API_BASE` is the API's address. Leave it out and the front end talks to
`http://127.0.0.1:8000`, which is what it always did.

### Signing in

Three accounts work as soon as the data is loaded:

| address | password | lands on |
|---|---|---|
| `qa.demo@fci-cu.edu.eg` | `FPAUS-demo-2022` | the QA dashboard |
| `dean.demo@fci-cu.edu.eg` | `FPAUS-demo-2022` | the executive dashboard |
| any doctor's address from the `doctors` table | `FPAUS-demo-2022` | that doctor's own view |

Every doctor in the generated data carries that password. To read an address out of the table, in phpMyAdmin or `php artisan tinker`:

```sql
select DrID, DrName, email from doctors limit 5;
```

Who reaches what is the account's role: `qa`, `dean` or `doctor`, in `doctors.role`. The two demo accounts above are the two that are not doctors, and every other address is a doctor. The API enforces it (`role:` on the routes in `routes/api.php`), and `GET /api/me` tells the page which dashboard to draw (`frontend/src/Login/AppWrapper.js`). A doctor's reports answer for the courses they teach; any other course is refused.

### What was run here, and what was not

On this machine: MariaDB 10.11 and PHP 8.2.32.

- `php artisan migrate:fresh` created the app's own tables and the ten warehouse
  tables.
- `php artisan warehouse:import --path Dataset/generated/warehouse.ndjson.gz` loaded every row in about four seconds.
- 42 GET endpoints under `/api` were called over HTTP. 36 answered 200 with
  numbers taken from those tables (for example `/api/Dashboard/averageGPA`:
  2.482 for 2017, 2.498 for 2021). Six do not work, and none of them because of
  the move to MariaDB:
  - `/api/Dashboard/getCSCount`, `getISCount`, `getITCount`, `getDSCount` and
    `getAICount` are routed to controller methods that do not exist, so they
    throw `BadMethodCallException`. The routes and the missing methods are the
    original code's.
  - `/api/user` expects a signed-in user, and this app has no sign-in on the API
    side.
- The front end installs and builds: `npm install` (1,586 packages) and
  `npm run build` finish, with three unused-variable warnings from the original
  code. `REACT_APP_API_BASE` was checked by building with it set to a test
  address and finding that address in the bundle.
- Not run: the POST endpoints (they take form values the dashboards send), the
  login screen against real users, and any SQL Server connection - the app no
  longer opens one.

### Dependencies

The lock file dated from 2022 and would not install on PHP 8.1 or newer:
`nette/schema` and Carbon both refused PHP 8.2, and `fzaninotto/faker` stopped at
PHP 7. `composer.json` now accepts PHP 8, `fzaninotto/faker` became
`fakerphp/faker`, phpunit moved to `^9.6`, and `composer update` refreshed the
lock. `composer install` completes on PHP 8.2 again.

Laravel 8 is out of support: `composer audit` reports 39 advisories across 3
packages. That is the framework generation the project was written on, not
something these changes introduced. Upgrading it is a separate piece of work.

### On a host like alwaysdata

Nothing here needs SQL Server any more, so the API can run on ordinary PHP
hosting with MySQL: create the database, set the six `DB_*` values, run the two
commands above, and point the front end's `REACT_APP_API_BASE` at the site's
address. The front end is a static build, so `npm run build` and upload
`frontend/build`. What still would not work there: the login screen (the API has
no authentication), the five `...Count` dashboard routes above, and anything
depending on files in `storage/` staying writable between deploys.

### The data

The repository carries no dataset. Everything the application reads is produced by `Dataset/generate.py`, which is the only place that says what the data looks like. The people in it are not real: names are built from a first and last name list, every student's address is `first.last@gmail.com`, ids run in sequence, and GPAs are continuous between 1.000 and 3.999 with no two students alike.

From the repository root:

    python3 Dataset/generate.py --out Dataset/generated
    php backend/GraduationProjectLaravel/artisan migrate
    php backend/GraduationProjectLaravel/artisan warehouse:import --path Dataset/generated/warehouse.ndjson.gz

The import takes a minute or two: 91,099 fact rows, 88,096 exam rows and 3,001 students. `--fresh` empties the warehouse tables first.

The script writes two files. `warehouse.ndjson.gz` holds the ten warehouse tables: 5 departments, 12 locations, 21 time rows, 175 courses, 250 doctors, 251 teaching assistants, 2,458 lab groups, 3,001 students, 88,096 exams and 91,099 fact rows. `feedback.ndjson.gz` holds the two feedback tables, `drfeedback` (20,000 rows) and `TaFeedback` (60,000); the warehouse has no tables for them, so the importer does not read that file, and the mining part of the project was built on that labelled corpus.

The seed is in the script, so the same command writes the same bytes every time.
