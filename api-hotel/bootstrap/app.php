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
        // ✅ callback ici pour le rate limiter
        then: function () {
            RateLimiter::for('api', function ($request) {
                return Limit::perMinute(60)->by($request->ip());
            });
        },
    )
    ->withMiddleware(function (Middleware $middleware): void {
        //
    })
    ->withExceptions(function ($exceptions) {
        $exceptions->renderable(function (\Throwable $e, $request) {
    
            // On ne touche qu'aux routes API
            if ($request->is('api/*') || $request->expectsJson()) {
    
                $status = 500; // défaut
                $message = 'Server Error';
                $errors = null;
    
                // Gestion des exceptions HTTP spécifiques
                if (method_exists($e, 'getStatusCode')) {
                    $status = $e->getStatusCode();
    
                    switch ($status) {
                        case 400:
                            $message = 'Bad Request.';
                            break;
                        case 401:
                            $message = 'Unauthorized. Please authenticate.';
                            break;
                        case 403:
                            $message = 'Forbidden. You do not have access.';
                            break;
                        case 404:
                            $message = 'Resource not found';
                            break;
                        case 405:
                            $message = 'Method not allowed.';
                            break;
                        case 422:
                            $message = 'Validation failed';
                            // Extraire les erreurs de validation
                            if (method_exists($e, 'errors')) {
                                $errors = $e->errors();
                            }
                            break;
                        case 429:
                            $message = 'Too many requests. Try again later.';
                            break;
                        case 500:
                            $message = 'Internal Server Error. Please try again later.';
                            break;
                        default:
                            $message =  $e->getMessage();
                            break;
                    }
                }
    
                $payload = [
                    'status' => 'error',
                    'message' => $message,
                ];
    
                if ($errors) {
                    $payload['errors'] = $errors;
                }
    
                return response()->json($payload, $status);
            }
        });
    })
    
    ->create();
