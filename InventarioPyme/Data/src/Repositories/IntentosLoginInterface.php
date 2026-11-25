<?php
declare(strict_types=1);

namespace App\Repositories;

// lleva la cuenta de los logins fallidos para frenar a quien prueba claves
interface IntentosLoginInterface
{
    public function fallidosDesde(string $email, string $desde): int;

    public function registrarFallido(string $email, string $ip): void;

    public function limpiar(string $email): void;
}
