<?php

namespace App\Services;

use App\Models\SmsGatewaySetting;

class SmsGatewayCredentials
{
    public function current(): array
    {
        $saved = SmsGatewaySetting::query()->find(1);

        return [
            'url' => rtrim((string) config('smsgate.url'), '/'),
            'username' => $saved !== null
                ? (string) $saved->username
                : (string) config('smsgate.username', ''),
            'password' => $saved !== null
                ? (string) $saved->password
                : (string) config('smsgate.password', ''),
            'device_id' => $saved !== null
                ? (string) ($saved->device_id ?? '')
                : (string) config('smsgate.device_id', ''),
            'timeout' => max(3, (int) config('smsgate.timeout', 15)),
        ];
    }

    public function configured(): bool
    {
        $settings = $this->current();

        return filled($settings['username']) && filled($settings['password']);
    }
}
