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
React front end in `frontend`. The API answers every report and dashboard query
the faculty asked for, against a data warehouse; the front end draws them.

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

### Signing in

`POST /api/login` starts a session and answers with the session cookie, not with
a token. The cookie is httpOnly (`config/session.php`), so the page cannot read
it and a script injected into the page has nothing to take. The front end sends
it by itself (`withCredentials` on axios, `credentials: 'include'` on fetch, both
set once in `frontend/src/api.js`).

A cookie that can act on its own needs a CSRF check, so the front end asks for
one first: `GET /sanctum/csrf-cookie` sets the `XSRF-TOKEN` cookie, and every
request that changes something sends it back as `X-XSRF-TOKEN`. That cookie is
not a credential, and it is the only one JavaScript can see.

Four settings in `.env` decide how this works:

| setting | what it does |
|---|---|
| `FRONTEND_URL` | the SPA's origin, or a comma-separated list. The API answers only these origins with cookies. A wildcard cannot be used with credentials. Left unset, `APP_URL` and `http://localhost:3000` are allowed, which covers a deployment that serves the built front end from the API's own host. |
| `SANCTUM_STATEFUL_DOMAINS` | the hosts the browser may call the API from as a first-party client, `host[:port]`, no scheme. A request whose `Origin` or `Referer` is on this list gets a session and the CSRF check. It adds to the defaults (localhost, the development server, `APP_URL`), so it cannot lock the development page out. |
| `SESSION_DOMAIN` | blank/`null` for the API's own host; `.example.com` when the SPA is on a subdomain. |
| `SESSION_SAME_SITE` | `lax` when the SPA and the API share a host (`localhost:3000` and `localhost:8000` do). A SPA on another site needs `none`, which needs `SESSION_SECURE_COOKIE=true` and https. |

The API still accepts `Authorization: Bearer <token>` for scripts, and a token
still lasts as long as `SANCTUM_EXPIRATION` says. It is no longer issued by
`/api/login`: a token in the sign-in answer would be a token in JavaScript,
which is what this changed. A token's expired rows are removed by
`sanctum:prune-expired --hours=24`, which `app/Console/Kernel.php` schedules
daily. A schedule only runs where the scheduler does; on a host that is this
line in cron:

```sh
* * * * * cd /path/to/backend/GraduationProjectLaravel && php artisan schedule:run >> /dev/null 2>&1
```

Signing in itself does not depend on that list: the route starts a session for
any caller, so a script or a test that sends no `Origin` is signed in the same
way, and gets a session cookie it can keep. What the list decides is whether a
*browser* on that origin is treated as first-party on every later call.

A session ends when it is signed out of (`POST /api/logout` invalidates it),
when it has been idle for `SESSION_LIFETIME` minutes, or when its cookie is gone.
A doctor who signs out on one machine stays signed in on the others. Changing or resetting a password invalidates that account's previous sessions and API tokens.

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
REACT_APP_API_BASE=http://localhost:8000 npm start   # http://localhost:3000
```

`REACT_APP_API_BASE` is the API's address. Leave it out and the front end talks to
`http://localhost:8000`. Use `localhost` rather than `127.0.0.1` unless you know
why: the session cookie belongs to the host that set it, and a page on
`localhost:3000` only shares cookies with `localhost:8000`, not with
`127.0.0.1:8000`. The address also has to be on `SANCTUM_STATEFUL_DOMAINS` for
the API to treat the page as its own.

### Doctor passwords and the XAMPP demo

Run `php artisan migrate` after pulling. The shared warehouse password is no
longer accepted. A doctor joining this local installation can use **Forgot
password?** on the sign-in page to set their first password. Doctors who have
already set their own keep it, including after `php artisan warehouse:import
--fresh`. To change it, open **Change password** from the profile, enter your
current password, and sign in again after saving.

To test a reset on XAMPP, set these Laravel `.env` values, then run
`php artisan config:clear`:

```dotenv
MAIL_MAILER=log
MAIL_FROM_ADDRESS=no-reply@example.test
PASSWORD_RESET_FRONTEND_URL=http://localhost:3000
```

1. Pick a non-demo doctor's email from `doctors` in phpMyAdmin.
2. Request a link using **Forgot password?**. Open the latest reset link for
   that email in `storage/logs/laravel.log`; copy it from `http` through the
   complete `#token=...&email=...` fragment. No email is sent with `log`.
3. Pick a new password and sign in. The link can only be used once and expires
   after 30 minutes. Keep the log private; it contains active links. Configure
   real mail instead of the log driver for a shared deployment.

On the local sign-in page, **Try QA demo** and **Try dean demo** use only the
two named demo accounts after the warehouse is loaded. The shortcuts require
`APP_ENV=local`, `LOCAL_DEMO_LOGIN=true`, and a loopback request. They return
404 outside local, even if the flag is still set. These two demo accounts
cannot change or reset their passwords. The API still uses `doctors.role`
to choose which dashboards and reports an account can access.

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

### Backend report tests

From `backend/GraduationProjectLaravel`, run `php artisan test`. The default
suite uses SQLite in memory. The two dashboard charts that group by the year
of a timestamp use SQLite's date syntax in tests and retain `YEAR()` on
MySQL and MariaDB. `CollegeReportTest` checks both charts, the dean and failed
student summaries, and the course list.

### Front-end TypeScript

The API client, course and report helpers, number formatting, report controls,
and shared chart states are typed. Existing routes, pages, dashboards, and
charts can stay in JavaScript while they are migrated in smaller steps. From
`frontend`, run `npm ci`, `npm run typecheck`, `npm test -- --watchAll=false`,
and `npm run build`. The app still uses React Scripts 5, so the compiler is
pinned to TypeScript 4.9.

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

### Report cache and queue (local/XAMPP)

The default first page of the QA, year performance and failed-student reports,
plus the dean and average-year summaries, are cached for 10 minutes. Other
page sizes, later pages and full exports are not cached. A successful warehouse
import invalidates these results and queues a job to warm the cache again.

Use `CACHE_DRIVER=file` and `QUEUE_CONNECTION=database` in the Laravel `.env`.
No Redis or extra service is needed. From `backend/GraduationProjectLaravel`,
run `php artisan migrate` to create the `jobs` table, then run
`php artisan queue:work` in a separate XAMPP shell to process jobs. Without a
worker, reports still work: the first request fills the cache. To warm it
manually after an out-of-band edit, run `php artisan cache:clear` followed by
`php artisan reports:warm`. Existing setups with `QUEUE_CONNECTION=sync` run
warm-up inline during the import instead.

### The data

The repository carries no dataset. Everything the application reads is produced by `Dataset/generate.py`, which is the only place that says what the data looks like. The people in it are not real: names are built from a first and last name list, every student's address is `first.last@gmail.com`, ids run in sequence, and GPAs are continuous between 1.000 and 3.999 with no two students alike.

From the repository root:

    python3 Dataset/generate.py --out Dataset/generated
    php backend/GraduationProjectLaravel/artisan migrate
    php backend/GraduationProjectLaravel/artisan warehouse:import --path Dataset/generated/warehouse.ndjson.gz

The import takes a minute or two: 91,099 fact rows, 88,096 exam rows and 3,001 students. `--fresh` empties the warehouse tables first.

The script writes two files. `warehouse.ndjson.gz` holds the ten warehouse tables: 5 departments, 12 locations, 21 time rows, 175 courses, 250 doctors, 251 teaching assistants, 2,458 lab groups, 3,001 students, 88,096 exams and 91,099 fact rows. `feedback.ndjson.gz` holds the two feedback tables, `drfeedback` (20,000 rows) and `TaFeedback` (60,000); the warehouse has no tables for them, so the importer does not read that file, and the mining part of the project was built on that labelled corpus.

The seed is in the script, so the same command writes the same bytes every time.

The two files are committed under `backend/GraduationProjectLaravel/database/warehouse/`, so a fresh clone can import without generating anything first.

Any change to the warehouse schema means regenerating them: `python3 Dataset/generate.py --out backend/GraduationProjectLaravel/database/warehouse` rewrites both files in place. The importer refuses a file whose column names do not match the tables, and says so when it does.
