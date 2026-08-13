<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\StoreController;
use App\Http\Controllers\CartController;
use App\Http\Controllers\CheckoutController;
use App\Http\Controllers\OrderController;
use App\Http\Controllers\AdminController;
use App\Http\Controllers\ContactController;
use App\Http\Controllers\SallaWebhookController;

/*
|--------------------------------------------------------------------------
| Web Routes - Miral Store (Laravel + Salla Integration)
|--------------------------------------------------------------------------
*/

Route::get('/', [StoreController::class, 'index'])->name('home');
Route::get('/shop', [StoreController::class, 'shop'])->name('shop.index');
Route::get('/shop/{id}', [StoreController::class, 'show'])->name('shop.show');
Route::get('/categories', [StoreController::class, 'categories'])->name('categories.index');
Route::get('/about', [StoreController::class, 'about'])->name('about');

// Contact
Route::get('/contact', [ContactController::class, 'show'])->name('contact.show');
Route::post('/contact', [ContactController::class, 'send'])->name('contact.send');

// Cart Routes
Route::get('/cart', [CartController::class, 'index'])->name('cart.index');
Route::post('/cart/add', [CartController::class, 'add'])->name('cart.add');
Route::post('/cart/update', [CartController::class, 'update'])->name('cart.update');
Route::post('/cart/remove', [CartController::class, 'remove'])->name('cart.remove');

// Checkout Routes
Route::get('/checkout', [CheckoutController::class, 'index'])->name('checkout.index');
Route::post('/checkout/process', [CheckoutController::class, 'process'])->name('checkout.process');

// Track Order
Route::get('/track', [OrderController::class, 'track'])->name('orders.track');

// User Auth & Orders
Route::middleware(['auth'])->group(function () {
    Route::get('/orders', [OrderController::class, 'index'])->name('orders.index');
    Route::get('/orders/{id}', [OrderController::class, 'show'])->name('orders.show');
    Route::get('/account/profile', [StoreController::class, 'profile'])->name('account.profile');
    Route::post('/account/profile', [StoreController::class, 'updateProfile'])->name('account.profile.update');
});

// Admin Dashboard Routes
Route::middleware(['auth', 'admin'])->prefix('admin')->group(function () {
    Route::get('/', [AdminController::class, 'dashboard'])->name('admin.dashboard');
    Route::get('/products', [AdminController::class, 'products'])->name('admin.products');
    Route::post('/products/add', [AdminController::class, 'addProduct'])->name('admin.products.add');
    Route::post('/products/delete', [AdminController::class, 'deleteProduct'])->name('admin.products.delete');
    Route::get('/orders', [AdminController::class, 'orders'])->name('admin.orders');
    Route::post('/orders/update-status', [AdminController::class, 'updateOrderStatus'])->name('admin.orders.update-status');
    Route::get('/customers', [AdminController::class, 'customers'])->name('admin.customers');
    Route::get('/settings', [AdminController::class, 'settings'])->name('admin.settings');
    Route::post('/settings', [AdminController::class, 'updateSettings'])->name('admin.settings.update');
});

// Salla Webhook
Route::post('/api/salla/webhook', [SallaWebhookController::class, 'handle'])->name('salla.webhook');
