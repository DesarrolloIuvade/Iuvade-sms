<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class SmsMessage extends Model
{
    protected $fillable = [
        'user_id', 'recipient', 'body', 'status', 'remote_id', 'http_code',
        'error_message', 'sent_at', 'checked_at',
    ];

    protected function casts(): array { return ['sent_at'=>'datetime', 'checked_at'=>'datetime']; }
    public function user() { return $this->belongsTo(User::class); }
    public function getStatusLabelAttribute(): string
    {
        return match ($this->status) {
            'pending' => 'Pendiente', 'processed' => 'Procesado', 'accepted'=>'Aceptado',
            'sent' => 'Enviado', 'delivered' => 'Entregado', 'failed'=>'Fallido',
            'cancelled'=>'Cancelado', 'cancelling'=>'Cancelando', 'error'=>'Error de API',
            default => 'Sin verificar',
        };
    }
}
