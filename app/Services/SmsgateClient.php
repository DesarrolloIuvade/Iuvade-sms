<?php

namespace App\Services;

use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\PendingRequest;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Http;

class SmsgateClient
{
    public function __construct(private readonly SmsGatewayCredentials $credentials)
    {
    }

    public function configured()
    {
        return $this->credentials->configured();
    }

    private function endpoint(string $path, array $settings)
    {
        return $settings['url'].'/3rdparty/v1/'.ltrim($path, '/');
    }

    private function request(array $settings): PendingRequest
    {
        return Http::acceptJson()
            ->asJson()
            ->withBasicAuth($settings['username'], $settings['password'])
            ->timeout($settings['timeout']);
    }

    public function send(string $phone, string $text)
    {
        $settings = $this->credentials->current();
        if (blank($settings['username']) || blank($settings['password'])) {
            return ['ok' => false, 'code' => null, 'data' => [], 'error' => 'Configura las credenciales de SMSGate.'];
        }
        $payload = [
            'phoneNumbers' => [$phone],
            'textMessage' => ['text' => $text],
        ];
        if (filled($settings['device_id'])) {
            $payload['deviceId'] = $settings['device_id'];
        }
        try {
            return $this->format($this->request($settings)->post($this->endpoint('messages', $settings), $payload));
        } catch (ConnectionException $e) {
            report($e);
            return ['ok' => false, 'code' => null, 'data' => [], 'error' => 'No se pudo conectar con SMSGate. Verifica su Internet y el de su dispositivo.'];
        }
    }

    public function status(string $remoteId)
    {
        $settings = $this->credentials->current();
        if (blank($settings['username']) || blank($settings['password'])) {
            return ['ok' => false, 'code' => null, 'data' => [], 'error' => 'Faltan credenciales de SMSGate.'];
        }
        try {
            return $this->format($this->request($settings)->get($this->endpoint('messages/'.rawurlencode($remoteId), $settings)));
        } catch (ConnectionException $e) {
            report($e);
            return ['ok' => false, 'code' => null, 'data' => [], 'error' => 'No hay conexión con SMSGate en este momento.'];
        }
    }

    private function format(Response $response)
    {
        $data = $response->json();
        if (!is_array($data)) {
            $data = [];
        }
        $details = $data['message'] ?? $data['error'] ?? null;
        $error = $response->successful() ? null : (
            is_string($details) && $details !== ''
                ? mb_substr($details, 0, 250)
                : 'La API respondió con HTTP '.$response->status().'.'
        );

        return [
            'ok' => $response->successful(),
            'code' => $response->status(),
            'data' => $data,
            'error' => $error,
        ];
    }

    public static function normalizeState(mixed $value, string $fallback = 'accepted')
    {
        $state = strtolower(trim((string) ($value ?? '')));

        return in_array($state, ['pending', 'processed', 'sent', 'delivered', 'failed', 'cancelled', 'cancelling'], true)
            ? $state
            : $fallback;
    }
}
