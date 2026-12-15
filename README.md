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

Then create the tables and load the data:

```sh
php artisan migrate          # the app's own tables, plus the warehouse's ten
php artisan warehouse:import # the rows, from database/warehouse/warehouse.ndjson.gz
php artisan serve            # http://127.0.0.1:8000
```

`warehouse:import --fresh` empties the warehouse tables first. The import takes a
minute or two: 91,099 fact rows, 88,096 exam rows and 3,001 students.

### The front end

```sh
cd frontend
npm install
REACT_APP_API_BASE=http://127.0.0.1:8000 npm start   # http://localhost:3000
```

`REACT_APP_API_BASE` is the API's address. Leave it out and the front end talks to
`http://127.0.0.1:8000`, which is what it always did.

### What the data is

The rows are hers. They were decoded from `Dataset/FinalDataWarehouses.bacpac` -
a SQL Server export, which stores its rows in SQL Server's binary format - and
written to `database/warehouse/warehouse.ndjson.gz` once, outside the
application. Nothing was generated, sampled or invented: 175 courses, 250
doctors, 251 teaching assistants, 3,001 students, 91,099 fact rows.

Two things were changed on the way out, and only these: one doctor's name
(`HaceroÄŸlu`, which was UTF-8 that had been read as Latin-1) was put back
together, and SQL Server's datetime pairs became ordinary timestamps.

The other file in `Dataset/`, `FacultyPerformanceAnalaysis.bacpac`, is the
operational database the warehouse was built from. It is not used by the
application and is not imported.
