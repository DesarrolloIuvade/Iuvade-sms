<?php

namespace App\Http\Controllers\Sms;

use App\Http\Controllers\Controller;
use App\Models\SmsGatewaySetting;
use App\Services\SmsGatewayCredentials;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class GatewayController extends Controller
{
    public function index(SmsGatewayCredentials $credentials): Response
    {
        $settings = $credentials->current();

        return Inertia::render('sms/settings', [
            'configured' => $credentials->configured(),
            'hasPassword' => filled($settings['password']),
            'username' => $settings['username'],
            'deviceId' => $settings['device_id'],
            'server' => $settings['url'],
            'flash' => [
                'success' => session('success'),
                'error' => session('error'),
            ],
        ]);
    }

    public function update(Request $request, SmsGatewayCredentials $credentials): RedirectResponse
    {

     $data = $request->validate([
            'username' => ['required', 'string', 'max:150'],
            'password' => ['nullable', 'string', 'max:300'],
            'device_id' => ['nullable', 'string', 'max:150'],
            'current_password' => ['required', 'current_password'],
        ]);

        $setting = SmsGatewaySetting::query()->find(1);
        if ($setting === null) {
            $setting = new SmsGatewaySetting();
            $setting->id = 1;
            $setting->password = $credentials->current()['password'];
        }

        $setting->username = trim($data['username']);
        $setting->device_id = trim($data['device_id'] ?? '');

        if (filled($data['password'] ?? null)) {
            $setting->password = $data['password'];
        }

        if (blank($setting->password)) {
            return back()->withErrors([
                'password' => 'Introduce una contraseña de SMSGate para guardar la conexión.',
            ]);
        }

        $setting->save();

        return redirect()->route('sms.settings')->with('success', 'Credenciales de SMSGate actualizadas correctamente.');
    }
}
