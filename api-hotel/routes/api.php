<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\V1\HotelController;
use App\Http\Controllers\Api\V1\HotelPictureController;

Route::get('/test', function () {
    return response()->json(['message' => 'API routes working']);
});

Route::get('/debug/db', function () {
    try {
        $connection = \DB::connection()->getPdo();
        $driver = \DB::connection()->getDriverName();
        $database = \DB::connection()->getDatabaseName();
        
        $hotels = \App\Models\Hotel::select('id', 'name', 'city')->limit(5)->get();
        
        return response()->json([
            'driver' => $driver,
            'database' => $database,
            'connection' => 'OK',
            'sample_hotels' => $hotels->toArray(),
            'total_hotels' => \App\Models\Hotel::count()
        ]);
    } catch (\Exception $e) {
        return response()->json([
            'error' => $e->getMessage(),
            'connection' => 'FAILED'
        ], 500);
    }
});

Route::prefix('v1')
    ->middleware('throttle:api') // <-- rate limiter appliqué à toutes les routes v1
    ->group(function () {

    Route::prefix('hotels')->group(function () {
        Route::get('/', [HotelController::class, 'index']);
        Route::post('/', [HotelController::class, 'store']);

        // Routes spécifiques AVANT les routes avec paramètres
        Route::get('{hotel}/pictures', [HotelController::class, 'pictures']);

        // Routes des images
        Route::post('{hotel}/pictures', [HotelPictureController::class, 'store']);
        Route::put('{hotel}/pictures/{picture}', [HotelPictureController::class, 'update']);
        Route::delete('{hotel}/pictures/{picture}', [HotelPictureController::class, 'destroy']);

        // Routes générales des hôtels (après les routes spécifiques)
        Route::get('{id}', [HotelController::class, 'show']);
        Route::put('{id}', [HotelController::class, 'update']);
        Route::delete('{id}', [HotelController::class, 'destroy']);
    });
});

