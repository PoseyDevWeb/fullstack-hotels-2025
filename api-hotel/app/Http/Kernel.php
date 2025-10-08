<?php

namespace App\Http;

use Illuminate\Foundation\Http\Kernel as HttpKernel;
use App\Http\Middleware\HandleCors;

class Kernel extends HttpKernel
{
    protected $middleware = [
        HandleCors::class,
    ];

    protected $middlewareGroups = [
        'api' => [
            'throttle:api',
            'bindings',
        ],
    ];

    protected $routeMiddleware = [
        'auth' => \App\Http\Middleware\Authenticate::class,
    ];
}
