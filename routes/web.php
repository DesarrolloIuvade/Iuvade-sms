<?php

use Illuminate\Support\Facades\Route;

Route::inertia('/', 'welcome')->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('/dashboard', function () {
        return redirect()->route('sms.panel');
    })->name('dashboard');
});

require __DIR__.'/settings.php';

require __DIR__.'/nexosms.php';
