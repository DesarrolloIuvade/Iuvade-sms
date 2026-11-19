<?php

use App\Http\Controllers\Sms\ContactController;
use App\Http\Controllers\Sms\DashboardController;
use App\Http\Controllers\Sms\GatewayController;
use App\Http\Controllers\Sms\MessageController;
use Illuminate\Support\Facades\Route;

Route::middleware('auth')->group(function () {
    Route::get('/panel', [DashboardController::class, 'index'])->name('sms.panel');
    Route::get('/sms/nuevo', [MessageController::class, 'create'])->name('sms.create');
    Route::post('/sms', [MessageController::class, 'store'])->middleware('throttle:10,1')->name('sms.store');
    Route::get('/sms/historial', [MessageController::class, 'index'])->name('sms.index');
    Route::post('/sms/{message}/actualizar', [MessageController::class, 'refresh'])->name('sms.refresh');

    Route::get('/contactos', [ContactController::class, 'index'])->name('contacts.index');
    Route::post('/contactos', [ContactController::class, 'store'])->name('contacts.store');
    Route::get('/contactos/{contact}/editar', [ContactController::class, 'edit'])->name('contacts.edit');
    Route::put('/contactos/{contact}', [ContactController::class, 'update'])->name('contacts.update');
    Route::delete('/contactos/{contact}', [ContactController::class, 'destroy'])->name('contacts.destroy');
    Route::get('/configuracion-sms', [GatewayController::class, 'index'])->name('sms.settings');
    Route::put('/configuracion-sms', [GatewayController::class, 'update'])->middleware('throttle:5,1')->name('sms.settings.update');
});
