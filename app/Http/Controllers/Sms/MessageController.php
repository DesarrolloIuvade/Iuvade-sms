<?php
namespace App\Http\Controllers\Sms;

use App\Http\Controllers\Controller;
use App\Models\Contact;
use App\Models\SmsMessage;
use App\Services\SmsgateClient;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class MessageController extends Controller
{
    public function create(Request $request)
    {
        return Inertia::render('sms/compose', [
            'contacts' => Contact::query()->where('user_id', Auth::id())
                ->orderBy('name')->get(['id', 'name', 'phone']),
            'defaultPhone' => (string) $request->query('phone', ''),
        ]);
    }

    public function store(Request $request, SmsgateClient $api)
    {
        $input = $request->validate([
            'phone' => ['required', 'string', 'max:35'],
            'text' => ['required', 'string', 'min:1', 'max:1000'],
        ]);
        $phone = preg_replace('/[\s()\-]/u', '', $input['phone']);
        if (preg_match('/^9\d{8}$/', $phone)) {
            $phone = '+51'.$phone;
        }
        if (!preg_match('/^\+[1-9]\d{7,14}$/', $phone)) {
            throw ValidationException::withMessages([
                'phone' => 'Escribe un número válido.',
            ]);
        }
        if (!$api->configured()) {
            throw ValidationException::withMessages([
                'smsgate' => 'Faltan credenciales SMSGate.',
            ]);
        }

        $message = SmsMessage::create([
            'user_id' => Auth::id(),
            'recipient' => $phone,
            'body' => $input['text'],
            'status' => 'pending',
        ]);

        try {
            $result = $api->send($phone, $input['text']);
        } catch (\Throwable $e) {
            report($e);
            $result = [
                'ok' => false,
                'code' => null,
                'data' => [],
                'error' => 'Error inesperado al contactar SMSGate.',
            ];
        }
        $data = $result['data'] ?? [];
        $message->update([
            'status' => $result['ok']
                ? SmsgateClient::normalizeState($data['state'] ?? null)
                : 'error',
            'remote_id' => isset($data['id']) && is_scalar($data['id'])
                ? (string) $data['id'] : null,
            'http_code' => $result['code'],
            'error_message' => $result['ok'] ? null : ($result['error'] ?? 'Error en SMSGate'),
            'sent_at' => $result['ok'] ? now() : null,
        ]);

        return redirect()->route('sms.index')->with(
            $result['ok'] ? 'success' : 'error',
            $result['ok']
                ? 'SMSGate aceptó la solicitud.'
                : 'No se pudo confirmar el envío; revisa el detalle.'
        );
    }

    public function index(Request $request)
    {
        $q = trim((string) $request->query('q', ''));
        $status = trim((string) $request->query('status', ''));
        $allowed = ['pending','accepted','processed','sent','delivered','failed','error','cancelled','cancelling'];
        $query = SmsMessage::query()->where('user_id', Auth::id());
        if ($q !== '') {
            $query->where('recipient', 'like', '%'.str_replace(['%', '_'], ['\\%', '\\_'], $q).'%');
        }
        if (in_array($status, $allowed, true)) {
            $query->where('status', $status);
        }
        return Inertia::render('sms/history', [
            'rows' => $query->latest()->paginate(12)->withQueryString(),
            'filters' => ['q' => $q, 'status' => $status],
            'flash' => [
                'success' => session('success'),
                'error' => session('error'),
            ],
        ]);
    }

    public function refresh(SmsMessage $message, SmsgateClient $api)
    {
        abort_unless((int) $message->user_id === (int) Auth::id(), 403);
        if (!$message->remote_id) {
            return back()->with('error', 'No existe identificador remoto para consultar.');
        }
        $result = $api->status($message->remote_id);
        if (!$result['ok']) {
            return back()->with('error', 'No se pudo consultar el estado: '.($result['error'] ?? 'Error desconocido'));
        }
        $message->update([
            'status' => SmsgateClient::normalizeState($result['data']['state'] ?? null, $message->status),
            'checked_at' => now(),
            'error_message' => null,
        ]);
        return back()->with('success', 'Estado actualizado.');
    }
}
