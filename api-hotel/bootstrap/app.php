<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Cache\RateLimiting\Limit;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
        then: function () {
            RateLimiter::for('api', function ($request) {
                return Limit::perMinute(60)->by($request->ip());
            });
        },
    )
    ->withMiddleware(function (Middleware $middleware): void {
        // ✅ Active le CORS
        $middleware->use([
            \Illuminate\Http\Middleware\HandleCors::class,
        ]);
    })
    ->withExceptions(function ($exceptions) {
        $exceptions->renderable(function (\Throwable $e, $request) {
            if ($request->is('api/*') || $request->expectsJson()) {
                $status = method_exists($e, 'getStatusCode') ? $e->getStatusCode() : 500;
                $message = match ($status) {
                    400 => 'Bad Request.',
                    401 => 'Unauthorized. Please authenticate.',
                    403 => 'Forbidden. You do not have access.',
                    404 => 'Resource not found',
                    405 => 'Method not allowed.',
                    422 => 'Validation failed',
                    429 => 'Too many requests. Try again later.',
                    500 => 'Internal Server Error. Please try again later.',
                    default => $e->getMessage(),
                };

                $payload = ['status' => 'error', 'message' => $message];
                if (method_exists($e, 'errors')) {
                    $payload['errors'] = $e->errors();
                }

                return response()->json($payload, $status);
            }
        });
    })
    ->create();
