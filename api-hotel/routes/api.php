<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\V1\HotelController;
use App\Http\Controllers\Api\V1\HotelPictureController;

// Route de santé pour Docker healthcheck
Route::get('/health', function () {
    return response()->json([
        'status' => 'healthy',
        'timestamp' => now(),
        'service' => 'hotels-api'
    ]);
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

// Route pour obtenir les statistiques
Route::get('/stats', function () {
    return response()->json([
        'total_hotels' => \App\Models\Hotel::count(),
        'total_pictures' => \App\Models\HotelPicture::count(),
        'last_updated' => now(),
    ]);
});
