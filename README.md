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

## Run locally (Windows / XAMPP)

Install Git, XAMPP with PHP 8.2 and MariaDB, Composer 2, and Node.js 22. Run
`php -v` in the terminal first: it should use XAMPP's PHP. If it does not, add
XAMPP's `php` folder to your PATH and reopen the terminal. Composer checks
required extensions, including `pdo_mysql`, `mbstring`, `gd`, `dom`, and `zip`.
Enable any missing extension in the CLI `php.ini` shown by `php --ini`.
The steps below also work in a shell on macOS or Linux with MariaDB running.

### 1. Get the code and configure Laravel

Sign in to GitHub with an account that can read the repository. In a terminal:

```sh
git clone --depth 1 https://github.com/Noura-Saad19/Graduation-Project.git
cd Graduation-Project/backend/GraduationProjectLaravel
composer install
composer check-platform-reqs
php -r "file_exists('.env') || copy('.env.example', '.env');"
php artisan key:generate
```

Start **MySQL** in the XAMPP control panel. The API will use `artisan serve`, so
Apache is optional unless you want to open phpMyAdmin. In phpMyAdmin's **SQL**
tab (start Apache if using it), or in a MariaDB client, run:

```sql
CREATE DATABASE IF NOT EXISTS fpaus CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Open `backend/GraduationProjectLaravel/.env`. The template already contains the
local settings below. If your database user, password, or MySQL port is
different, use your actual values. Keep this file out of Git.

```dotenv
APP_ENV=local
APP_URL=http://localhost:8000
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=fpaus
DB_USERNAME=root
DB_PASSWORD=
CACHE_DRIVER=file
QUEUE_CONNECTION=database
FRONTEND_URL=http://localhost:3000
PASSWORD_RESET_FRONTEND_URL=http://localhost:3000
LOCAL_DEMO_LOGIN=true
MAIL_MAILER=log
MAIL_LOG_CHANNEL=single
MAIL_FROM_ADDRESS=no-reply@example.test
```

### 2. Create tables, load data, and start the API

From `backend/GraduationProjectLaravel`:

```sh
php artisan config:clear
php artisan migrate
php artisan warehouse:import
php artisan serve --host=127.0.0.1 --port=8000
```

The import reads the bundled `database/warehouse/warehouse.ndjson.gz`: 91,099
fact rows, 88,096 exams and 3,001 students. No Python, SQL Server, or separate
seed command is needed. Run the plain import only on an empty warehouse. For a
deliberate reload, `php artisan warehouse:import --fresh` replaces warehouse rows
but preserves individually set doctor passwords by email. Back up first.

Open a second terminal in `backend/GraduationProjectLaravel` for the worker:

```sh
php artisan queue:work --tries=1
```

File caching and the MariaDB queue need no Redis. Reports still open without a
worker; it warms the cache after an import. Stop it with Ctrl+C when done.

### 3. Start React

Open another terminal in `Graduation-Project/frontend`:

```sh
npm ci
npm start
```

Open `http://localhost:3000`. Keep `localhost` in the browser and the API's
frontend configuration so the sign-in cookies stay on the same host. Build
production files separately with `npm run build`; they land in `frontend/build`.

### 4. Sign in and test password reset

The sign-in screen has **Try QA demo** and **Try dean demo**. These work only
on a loopback Laravel install with `APP_ENV=local` and `LOCAL_DEMO_LOGIN=true`,
and the demo accounts cannot change or reset passwords. The old shared
password and the `doctors.old` column are gone after migration.

To test a doctor account, look up an email in `doctors` other than the two
`.demo` accounts, click **Forgot password?**, and open the latest matching
reset link in `backend/GraduationProjectLaravel/storage/logs/laravel.log`.
Copy the complete URL, including its `#token=...&email=...` part. Log mode sends
no email and the log contains live links, so keep it private. The link expires
in 30 minutes and works once. Sign in with your new password. The profile has
**Change password**; after saving, sign in again.

### Updating a checkout you already use

Run `git pull --ff-only` from the repository root, then `composer install` and
`php artisan migrate` in the Laravel folder, and `npm ci` in `frontend`. Keep
your `.env` and application key. Recheck the cache, queue and reset settings
above and restart the queue worker. Do not run the initial import again unless
you intend to reload the warehouse.

## Hosting a preview on alwaysdata Free

For a personal, noncommercial preview, alwaysdata Free can run PHP 8.2 and
MariaDB on the account's `alwaysdata.net` address. The 1 GB disk limit includes
all apps, files, email and databases; the account has 256 MB RAM. Check free
space and memory on the existing account before uploading. Free does not allow
an always-on queue worker. Do not create a second free account to get around
the limit. See the [Free plan limits](https://help.alwaysdata.com/en/docs/admin-billing/billing/public-cloud-prices/), [site address options](https://api.alwaysdata.com/v1/site/doc/), and [scheduled tasks](https://help.alwaysdata.com/en/docs/web-hosting/tasks/). The instructions below have been checked locally with a trimmed
URL prefix, not run on a live alwaysdata account.

1. In **Databases > MySQL**, create a dedicated database and user, then copy
   the host, name and username shown there into Laravel's `.env`. Do not reuse
   either of the other projects' databases.
2. In **Web > Sites**, add a PHP site at `ACCOUNT.alwaysdata.net/gp` with
   address-path trimming enabled. Use PHP 8.2 and set its root to only
   `Graduation-Project/backend/GraduationProjectLaravel/public` (adjust for
   your upload path). Do not point it at the repo or Laravel root. The prefix
   keeps the preview on one origin without taking over `/`.
3. Build locally from `frontend`, substituting the actual hostname, then copy
   the contents of `build/` into Laravel's `public/ui/` directory before upload:

   ```sh
   npm ci
   PUBLIC_URL=/gp/ui REACT_APP_BASE_PATH=/gp REACT_APP_API_BASE=https://ACCOUNT.alwaysdata.net/gp npm run build
   mkdir -p ../backend/GraduationProjectLaravel/public/ui
   cp -R build/. ../backend/GraduationProjectLaravel/public/ui/
   ```

   This is POSIX shell syntax (Git Bash works on Windows). Upload the Laravel
   directory and prebuilt UI by SFTP or SSH. No `node_modules` or Git history
   is needed on the host. Keep `storage` and `bootstrap/cache` writable.
4. Set `APP_ENV=production`, `APP_DEBUG=false`, `LOCAL_DEMO_LOGIN=false`,
   `APP_URL` and `PASSWORD_RESET_FRONTEND_URL` to the full HTTPS URL ending in
   `/gp`. Set `FRONTEND_URL` to the HTTPS origin **without** `/gp` and add the
   hostname alone to `SANCTUM_STATEFUL_DOMAINS`. Give GP its own session cookie
   with `SESSION_COOKIE=gp_session`, `SESSION_PATH=/gp`, `SESSION_DOMAIN=null`,
   `SESSION_SAME_SITE=lax`, and `SESSION_SECURE_COOKIE=true`. Leave file cache
   and database queue enabled. On the server, run from Laravel's directory:

   ```sh
   composer install --no-dev --prefer-dist --optimize-autoloader
   php artisan key:generate
   php artisan config:clear
   php artisan migrate --force
   php artisan warehouse:import
   ```

   Create `.env` from the template and set the values above before generating
   the key; never regenerate the key on a running install. Import only on a
   new database. In **Advanced > Scheduled tasks**, use the Laravel directory
   as the working directory and run `php artisan queue:work --stop-when-empty
   --max-time=50 --tries=1` once a minute to drain jobs and exit. Run `php
   artisan schedule:run` as a separate task if enabling scheduled maintenance.
5. Before making the site public, review the outstanding Laravel 8 and package
   advisories and verify the host's resource limits. Use synthetic data only.
   Keep log-based reset links to a private preview; for a shared site configure
   real mail for genuine account addresses. Do not send to the generated demo
   addresses or enable the local shortcut in production.

## Tests and data

```sh
# Laravel directory (requires pdo_sqlite and SQLite 3.35+ for the test migrations)
php artisan test

# frontend directory
npm run typecheck
npm test -- --watchAll=false
npm run build
```

The front end migrates to TypeScript in stages. Shared API and report modules,
the application routes, sign-in and password screens, navigation, and the report
and account pages, dashboards, and charts are typed. Only the test harness
and existing test files still use JavaScript.

The bundled warehouse and feedback files contain synthetic data. To regenerate
them locally, run `python Dataset/generate.py --out Dataset/generated` from the
repository root. To load that output instead of the bundled warehouse, use
`php backend/GraduationProjectLaravel/artisan warehouse:import --path Dataset/generated/warehouse.ndjson.gz`
against an empty database. `feedback.ndjson.gz` is for analysis, not this import.
