<?php

use App\Http\Controllers\AppController;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\RecordController;

Route::apiResource('apps', AppController::class)->except(['update']);

// 特定アプリに紐づくレコードの操作
Route::get('apps/{app}/records', [RecordController::class, 'index']);
Route::post('apps/{app}/records', [RecordController::class, 'store']);
Route::delete('records/{record}', [RecordController::class, 'destroy']);
