<?php

use App\Http\Controllers\Users\MeController;
use App\Http\Controllers\Users\DoctorPasswordController;
use App\Http\Middleware\VerifyDoctorPasswordSession;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| The reports and the dashboards are student data, so every route here except
| logging in and the contact form is behind auth:sanctum. The browser signs in
| at POST /login, which starts a session and answers with the session cookie;
| the cookie is httpOnly, so the page never holds a credential. A script may
| instead send "Authorization: Bearer <token>" with a token it was issued out
| of band. Anything with neither is answered with 401 before it reaches a
| controller.
|
| Past the token, the routes are grouped by what the account may reach: the
| whole college belongs to qa and dean, a doctor's own courses to all three.
| The groups are enforced here rather than in the page, because a page is only
| a suggestion - knowing the address of a report is enough to ask for it.
|
*/

// The sign-in route starts a session of its own. Sanctum starts one for a
// request from a stateful domain, but a client that is not a browser (a test,
// a script) sends no Origin and would otherwise have nowhere to put the
// session it just created. Starting it here makes signing in work for both.
// Five tries a minute per account and address: see the 'login' limiter in
// RouteServiceProvider.
Route::post('/login',[App\Http\Controllers\Users\UserController::class,'login'])
    ->middleware([\Illuminate\Session\Middleware\StartSession::class, 'throttle:login']);
Route::post('/login/demo', [App\Http\Controllers\Users\UserController::class, 'demoLogin'])
    ->middleware([\Illuminate\Session\Middleware\StartSession::class, 'throttle:login']);
Route::post('/forgot-password', [DoctorPasswordController::class, 'forgot'])->middleware('throttle:password-reset');
Route::post('/reset-password', [DoctorPasswordController::class, 'reset'])->middleware('throttle:password-reset');
Route::post('/contact',[App\Http\Controllers\ContactController::class,'send']);

Route::middleware(['auth:sanctum', VerifyDoctorPasswordSession::class])->group(function () {

    Route::post('/password', [DoctorPasswordController::class, 'change'])->middleware('throttle:password-reset');

    // Who the token belongs to, and the two calls that manage the token itself.
    Route::get('/user', function (Request $request) {
        return $request->user();
    });
    // The role the page needs to pick a dashboard, in one small answer.
    Route::get('/me',[MeController::class,'show']);
    Route::post('/logout',[App\Http\Controllers\Users\UserController::class,'logout']);
    // Who sits on the teaching board: staff rows, so behind the token like the
    // reports. Every role reads it; it is not student data.
    Route::get('/TeachingBoard/members',[App\Http\Controllers\TeachingBoard\TeachingBoardController::class,'members']);

    // A doctor's own courses and students. A doctor reads these for the courses
    // they teach, and qa and dean read the same endpoints for any course.
    // Narrowing a doctor to their own rows is the next step: it needs the course
    // filter that is not here yet.
    Route::middleware('role:qa,dean,doctor')->group(function () {
        Route::post('/Reports/getScoreBySpecificCourse',[\App\Http\Controllers\Report\Reports::class,'getScoreBySpecificCourse']);
        Route::get('/Reports/getAllCourses',[\App\Http\Controllers\Report\Reports::class,'getAllCourses']);
        Route::post('/Reports/DoctorReport',[\App\Http\Controllers\Report\Reports::class,'DoctorReport']);
        Route::post('/Reports/DoctorReport2',[\App\Http\Controllers\Report\Reports::class,'DoctorReport2']);
        Route::post('/Reports/DoctorReport3',[\App\Http\Controllers\Report\Reports::class,'DoctorReport3']);

        Route::post('/Dashboard/studentPerformanceForCourse',[\App\Http\Controllers\Dashboards\DashboardController::class,'studentPerformanceForCourse']);
        Route::post('/Dashboard/TAPerformanceForCourse',[\App\Http\Controllers\Dashboards\DashboardController::class,'TAPerformanceForCourse']);
        Route::post('/Dashboard/attendancePercentageForCourse',[\App\Http\Controllers\Dashboards\DashboardController::class,'attendancePercentageForCourse']);
        Route::post('/Dashboard/relationExamType',[\App\Http\Controllers\Dashboards\DashboardController::class,'relationExamType']);

        // The cross-tab: the reader picks two dimensions and a measure. The keys
        // are checked against a list in the controller, and a doctor is narrowed
        // to their own rows the same way the reports are.
        Route::get('/Analysis/options',[\App\Http\Controllers\Analysis\PivotController::class,'options']);
        Route::post('/Analysis/pivot',[\App\Http\Controllers\Analysis\PivotController::class,'pivot']);

        // Students whose term is going wrong in more than one course at once.
        // A doctor is narrowed to their own courses, like every other read.
        Route::get('/Analysis/early-warning/terms',[\App\Http\Controllers\Analysis\EarlyWarningController::class,'terms']);
        Route::get('/Analysis/early-warning',[\App\Http\Controllers\Analysis\EarlyWarningController::class,'index']);

        // How hard each kind of exam turned out to be, across the marks the
        // warehouse holds. Nothing per question exists, and the page says so.
        Route::get('/Analysis/exam-difficulty',[\App\Http\Controllers\Analysis\ExamDifficultyController::class,'index']);
    });

    // The whole college: every report, and the dashboards that count across all
    // departments. qa and dean only - a doctor has no course to scope these to,
    // and each one answers with other doctors' students.
    Route::middleware('role:qa,dean')->group(function () {
        Route::get('/Reports/QaReport',[\App\Http\Controllers\Report\Reports::class,'QaReport']);
        Route::get('/Reports/DeanReport',[\App\Http\Controllers\Report\Reports::class,'DeanReport']);
        Route::get('/Reports/StudentFailed',[\App\Http\Controllers\Report\Reports::class,'StudentFailed']);

        // The three per-year reports, one address each with the year in it.
        // They used to be eighteen: six per report, one per year, so a new year
        // meant three routes, three methods and a page. The four-digit check
        // keeps a word out of the controller; a year the warehouse does not
        // cover (Reports::FIRST_YEAR, Reports::LAST_YEAR) is answered with 404
        // there.
        Route::get('/Reports/year/{year}',[\App\Http\Controllers\Report\Reports::class,'year'])
            ->where('year', '[0-9]{4}');
        Route::get('/Reports/average-year/{year}',[\App\Http\Controllers\Report\Reports::class,'averageYear'])
            ->where('year', '[0-9]{4}');
        Route::get('/Reports/failed-students/{year}',[\App\Http\Controllers\Report\Reports::class,'failedStudents'])
            ->where('year', '[0-9]{4}');

        // The same reports as a file: CSV for a spreadsheet, and a page laid out
        // for paper that the browser turns into a PDF. They sit in this group so
        // an export is gated exactly like the report it exports.
        Route::get('/Reports/{report}/export.csv',[\App\Http\Controllers\Report\ReportExportController::class,'csv'])
            ->where('report', 'qa|dean');
        Route::get('/Reports/{report}/{year}/export.csv',[\App\Http\Controllers\Report\ReportExportController::class,'csv'])
            ->where('report', 'year|failed-students|average-year')
            ->where('year', '[0-9]{4}');
        Route::get('/Reports/{report}/print',[\App\Http\Controllers\Report\ReportExportController::class,'print'])
            ->where('report', 'qa|dean');
        Route::get('/Reports/{report}/{year}/print',[\App\Http\Controllers\Report\ReportExportController::class,'print'])
            ->where('report', 'year|failed-students|average-year')
            ->where('year', '[0-9]{4}');

        // The faculty's own sheet, in: a preview that writes nothing, then a
        // commit of the batch the preview produced. Both are qa and dean only.
        Route::post('/Imports/preview', [\App\Http\Controllers\Imports\ImportController::class, 'preview']);
        Route::post('/Imports/{batch}/commit', [\App\Http\Controllers\Imports\ImportController::class, 'commit']);

        // The same two files, made on the server instead of by the browser: a
        // real workbook and a real PDF, for when a file has to exist without a
        // reader pressing anything.
        Route::get('/Reports/{report}/export.xlsx',[\App\Http\Controllers\Report\ReportExportController::class,'xlsx'])
            ->where('report', 'qa|dean');
        Route::get('/Reports/{report}/{year}/export.xlsx',[\App\Http\Controllers\Report\ReportExportController::class,'xlsx'])
            ->where('report', 'year|failed-students|average-year')
            ->where('year', '[0-9]{4}');
        Route::get('/Reports/{report}/export.pdf',[\App\Http\Controllers\Report\ReportExportController::class,'pdf'])
            ->where('report', 'qa|dean');
        Route::get('/Reports/{report}/{year}/export.pdf',[\App\Http\Controllers\Report\ReportExportController::class,'pdf'])
            ->where('report', 'year|failed-students|average-year')
            ->where('year', '[0-9]{4}');

        //Route::post('/Reports/examRelation',[\App\Http\Controllers\Report\Reports::class,'examRelation']);

        Route::get('/Dashboard/getStudentsCount',[\App\Http\Controllers\Dashboards\DashboardController::class,'getStudentsCount']);
        Route::get('/Dashboard/getDoctorsCount',[\App\Http\Controllers\Dashboards\DashboardController::class,'getDoctorsCount']);
        Route::get('/Dashboard/getTAsCount',[\App\Http\Controllers\Dashboards\DashboardController::class,'getTAsCount']);
        Route::get('/Dashboard/getDepartmentsCount',[\App\Http\Controllers\Dashboards\DashboardController::class,'getDepartmentsCount']);
        Route::get('/Dashboard/studentPerformance',[\App\Http\Controllers\Dashboards\DashboardController::class,'studentPerformance']);
        Route::get('/Dashboard/doctorPerformance',[\App\Http\Controllers\Dashboards\DashboardController::class,'doctorPerformance']);
        Route::get('/Dashboard/TAPerformance',[\App\Http\Controllers\Dashboards\DashboardController::class,'TAPerformance']);
        //Route::get('/Dashboard/studentPerformanceForCourse',[\App\Http\Controllers\Dashboards\DashboardController::class,'studentPerformanceForCourse']);
        //Route::get('/Dashboard/TAPerformanceForCourse',[\App\Http\Controllers\Dashboards\DashboardController::class,'TAPerformanceForCourse']);
        //Route::get('/Dashboard/attendancePercentageForCourse',[\App\Http\Controllers\Dashboards\DashboardController::class,'attendancePercentageForCourse']);

        Route::get('/Dashboard/getCSPerformance',[\App\Http\Controllers\Dashboards\DashboardController::class,'getCSPerformance']);
        Route::get('/Dashboard/getISPerformance',[\App\Http\Controllers\Dashboards\DashboardController::class,'getISPerformance']);
        Route::get('/Dashboard/getITPerformance',[\App\Http\Controllers\Dashboards\DashboardController::class,'getITPerformance']);
        Route::get('/Dashboard/getDSPerformance',[\App\Http\Controllers\Dashboards\DashboardController::class,'getDSPerformance']);
        Route::get('/Dashboard/getAIPerformance',[\App\Http\Controllers\Dashboards\DashboardController::class,'getAIPerformance']);

        Route::get('/Dashboard/getCSCount',[\App\Http\Controllers\Dashboards\DashboardController::class,'getCSCount']);
        Route::get('/Dashboard/getISCount',[\App\Http\Controllers\Dashboards\DashboardController::class,'getISCount']);
        Route::get('/Dashboard/getITCount',[\App\Http\Controllers\Dashboards\DashboardController::class,'getITCount']);
        Route::get('/Dashboard/getDSCount',[\App\Http\Controllers\Dashboards\DashboardController::class,'getDSCount']);
        Route::get('/Dashboard/getAICount',[\App\Http\Controllers\Dashboards\DashboardController::class,'getAICount']);

        Route::get('/Dashboard/averageGPA',[\App\Http\Controllers\Dashboards\DashboardController::class,'averageGPA']);
        Route::get('/Dashboard/relationBetSuccessYears',[\App\Http\Controllers\Dashboards\DashboardController::class,'relationBetSuccessYears']);
    });
});
