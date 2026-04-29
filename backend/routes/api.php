<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\InquiryController;
use App\Http\Controllers\Api\OrderController;

// Public routes
Route::post('/login', [AuthController::class, 'login']);
Route::post('/register-admin', [AuthController::class, 'registerAdmin']);
Route::get('/track/{tracking_number}', [OrderController::class, 'track']);
Route::post('/inquiries', [InquiryController::class, 'store']);

// Protected routes (require authentication)
Route::middleware('auth:sanctum')->group(function () {
    // Authentication
    Route::post('/logout', [AuthController::class, 'logout']);

    // Admin-only routes (order management)
    Route::middleware('admin')->group(function () {
        Route::post('/orders', [OrderController::class, 'store']);
        Route::get('/orders', [OrderController::class, 'index']);
        Route::get('/orders/{id}', [OrderController::class, 'show']);
        Route::patch('/orders/{id}/status', [OrderController::class, 'updateStatus']);
        Route::get('/inquiries', [InquiryController::class, 'index']);
        Route::patch('/inquiries/{id}/acknowledge', [InquiryController::class, 'acknowledge']);
    });
});
