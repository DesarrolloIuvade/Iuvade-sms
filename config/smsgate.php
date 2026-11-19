<?php
return [
    'url' => rtrim(env('SMSGATE_URL', 'https://api.sms-gate.app'), '/'),
    'username' => env('SMSGATE_USERNAME', ''),
    'password' => env('SMSGATE_PASSWORD', ''),
    'device_id' => env('SMSGATE_DEVICE_ID', ''),
    'timeout' => (int) env('SMSGATE_TIMEOUT', 15),
];
