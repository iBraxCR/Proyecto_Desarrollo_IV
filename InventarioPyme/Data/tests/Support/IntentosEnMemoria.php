<?php
declare(strict_types=1);

namespace Tests\Support;

use App\Repositories\IntentosLoginInterface;

final class IntentosEnMemoria implements IntentosLoginInterface
{
    /** @var list<array{email: string, ip: string, fecha: string}> */
    public array $fallidos = [];

    public function fallidosDesde(string $email, string $desde): int
    {
        return count(array_filter($this->fallidos, fn ($f) => $f['email'] === $email && $f['fecha'] >= $desde));
    }

    public function registrarFallido(string $email, string $ip): void
    {
        $this->fallidos[] = ['email' => $email, 'ip' => $ip, 'fecha' => date('Y-m-d H:i:s')];
    }

    public function limpiar(string $email): void
    {
        $this->fallidos = array_values(array_filter($this->fallidos, fn ($f) => $f['email'] !== $email));
    }
}
