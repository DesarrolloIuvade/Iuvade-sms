<?php
namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Hash;

class CreateSmsAdmin extends Command
{
    protected $signature = 'sms:create-admin';
    protected $description = 'Crea el primer usuario de IUVADE SMS sin registro público';

    public function handle()
    {
        $name = trim((string) $this->ask('Nombre del usuario'));
        $email = strtolower(trim((string) $this->ask('Correo')));
        if ($name === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
            $this->error('Introduce un nombre y correo válidos.');
            return self::FAILURE;
        }
        if (User::query()->where('email', $email)->exists()) {
            $this->error('Ese correo ya está registrado.');
            return self::FAILURE;
        }
        $password = (string) $this->secret('Contraseña nueva (mínimo 10 caracteres)');
        $confirmation = (string) $this->secret('Confirmar contraseña');
        if (mb_strlen($password) < 10 || $password !== $confirmation) {
            $this->error('La contraseña debe tener al menos 10 caracteres y debe coincidir.');
            return self::FAILURE;
        }
        $user = User::create([
            'name' => $name,
            'email' => $email,
            'password' => Hash::make($password),
        ]);

        $user->forceFill(['email_verified_at' => now()])->save();
        $this->info('Usuario creado correctamente.');
        return self::SUCCESS;
    }
}
