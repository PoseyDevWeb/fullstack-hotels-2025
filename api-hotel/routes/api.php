<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\V1\HotelController;

Route::prefix('v1')->group(function () {
    Route::prefix('hotels')->group(function () {
        Route::get('/', [HotelController::class, 'index']);
        Route::get('{id}', [HotelController::class, 'show']);
        Route::post('/', [HotelController::class, 'store']);
        Route::put('{id}', [HotelController::class, 'update']);
        Route::delete('{id}', [HotelController::class, 'destroy']);
    });
});

