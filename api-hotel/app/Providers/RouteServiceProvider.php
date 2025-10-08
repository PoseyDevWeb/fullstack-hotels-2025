<?php

namespace App\Providers;

use Illuminate\Support\Facades\Route;
use Illuminate\Foundation\Support\Providers\RouteServiceProvider as ServiceProvider;

class RouteServiceProvider extends ServiceProvider
{
    /**
     * Chemin d’accueil après login (pas utilisé ici)
     */
    public const HOME = '/api/v1';

    /**
     * Définir les routes de l’application
     */
    public function boot(): void
    {
        $this->routes(function () {
            // Routes API v1
            Route::prefix('api/v1')
                ->middleware('api')
                ->namespace('App\Http\Controllers\Api\V1')
                ->group(base_path('routes/api.php'));
        });
    }
}
