<?php

use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Web Routes
|--------------------------------------------------------------------------
|
| Here is where you can register web routes for your application. These
| routes are loaded by the RouteServiceProvider within a group which
| contains the "web" middleware group. Now create something great!
|
*/



Route::get('/', function () {
    return view('welcome');
});

//Route::post('/login',[App\Http\Controllers\Users\UserController::class,'login']); // lOGIN url
Route::post('/login',[App\Http\Controllers\Users\UserController::class,'login']); // lOGIN url
//Route::get('/getCourse',[App\Http\Controllers\Users\UserController::class,'getCourse']); // lOGIN url

//Route::get('/showProfile',[App\Http\Controllers\profiles\profileController::class,'showProfile']);
//Route::get('/showProfile',[\App\Http\Controllers\Users\UserController::class,'showProfile']);

