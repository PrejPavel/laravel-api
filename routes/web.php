<?php

use \App\Http\Controllers\MessageController;
use App\Http\Controllers\ScreenController;
use App\Http\Controllers\LayoutController;
use Illuminate\Support\Facades\Route;

/*
Route::get('/', function () {
    return view('welcome');
});
*/
Route::redirect('/', 'admin');
Route::view("/player", "player");

Route::middleware('guest')->group(function () {
    Route::view("/login", "login")->name("login");
    //5 přihlášení za minutu
    Route::post("/login", [\App\Http\Controllers\LoginController::class, 'login'])->middleware('throttle:5,1');
});

Route::middleware('auth')->group(function () {
    Route::view("/admin", "admin")->name("admin");
    Route::post("/logout", [\App\Http\Controllers\LoginController::class, 'logout'])->name("logout");

    Route::prefix("api")->group(function () {
        Route::apiResource('screens', ScreenController::class);
        Route::apiResource('messages', MessageController::class);
        Route::get('layouts/{id}', [LayoutController::class, 'show']);
        Route::put('layouts/{id}', [LayoutController::class, 'update']);
    });
});
