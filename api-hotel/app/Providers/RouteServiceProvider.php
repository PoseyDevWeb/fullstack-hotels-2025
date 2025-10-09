<?php

namespace App\Providers;

use Illuminate\Support\Facades\Route;
use Illuminate\Foundation\Support\Providers\RouteServiceProvider as ServiceProvider;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Cache\RateLimiting\Limit;

class RouteServiceProvider extends ServiceProvider
{
    public const HOME = '/api/v1';

    public function boot(): void
    {
        $this->configureRateLimiting();
        // Routes API configurées dans bootstrap/app.php avec le préfixe /api
        // Plus besoin de configuration supplémentaire ici
    }

    protected function configureRateLimiting(): void
    {
        
    }
}
