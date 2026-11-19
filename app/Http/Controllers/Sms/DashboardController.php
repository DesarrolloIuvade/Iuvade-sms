<?php

namespace App\Http\Controllers\Sms;

use App\Http\Controllers\Controller;
use App\Models\SmsMessage;
use App\Services\SmsGatewayCredentials;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(SmsGatewayCredentials $credentials): Response
    {
        $messages = SmsMessage::query()->where('user_id', Auth::id());

        return Inertia::render('sms/panel', [
            'counts' => [
                'total' => (clone $messages)->count(),
                'delivered' => (clone $messages)->where('status', 'delivered')->count(),
                'sent' => (clone $messages)->whereIn('status', ['sent', 'delivered'])->count(),
                'pending' => (clone $messages)->whereIn('status', ['pending', 'accepted', 'processed', 'cancelling'])->count(),
                'failed' => (clone $messages)->whereIn('status', ['failed', 'error'])->count(),
            ],
            'recent' => (clone $messages)->latest()->limit(7)->get([
                'id', 'recipient', 'body', 'status', 'created_at',
            ]),
            'configured' => $credentials->configured(),
        ]);
    }
}
