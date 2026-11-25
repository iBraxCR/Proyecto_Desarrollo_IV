<?php
declare(strict_types=1);

namespace App\Repositories;

use Illuminate\Database\Capsule\Manager as DB;

final class IntentosLoginRepository implements IntentosLoginInterface
{
    public function fallidosDesde(string $email, string $desde): int
    {
        return DB::table('intentos_login')
            ->where('email', $email)
            ->where('fecha', '>=', $desde)
            ->count();
    }

    public function registrarFallido(string $email, string $ip): void
    {
        DB::table('intentos_login')->insert([
            'email' => $email,
            'ip' => substr($ip, 0, 45),
            'fecha' => date('Y-m-d H:i:s'),
        ]);
    }

    public function limpiar(string $email): void
    {
        DB::table('intentos_login')->where('email', $email)->delete();
    }
}
