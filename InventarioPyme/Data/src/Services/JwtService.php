<?php
declare(strict_types=1);

namespace App\Services;

use App\Core\Exceptions\Errors;
use Firebase\JWT\JWT;
use Firebase\JWT\Key;
use InvalidArgumentException;
use Throwable;

final class JwtService
{
    private const ALGORITHM = 'HS256';
    private const MIN_SECRET_LENGTH = 32;

    public function __construct(
        private readonly string $secret,
        private readonly int $ttlSeconds = 28800,
        private readonly string $issuer = 'inventario-pyme-api',
    ) {
        if (strlen($secret) < self::MIN_SECRET_LENGTH) {
            throw new InvalidArgumentException('JWT_SECRET debe tener al menos 32 caracteres.');
        }
    }

    public function issue(array $user, ?int $now = null): array
    {
        $now ??= time();
        $payload = [
            'iss' => $this->issuer,
            'sub' => (string) $user['id'],
            'iat' => $now,
            'exp' => $now + $this->ttlSeconds,
            'email' => $user['email'],
            'rol' => $user['rol'],
            'nombre' => $user['nombre'],
        ];

        return [
            'token' => JWT::encode($payload, $this->secret, self::ALGORITHM),
            'expires_in' => $this->ttlSeconds,
        ];
    }

    public function verify(string $token): array
    {
        try {
            $claims = JWT::decode($token, new Key($this->secret, self::ALGORITHM));
        } catch (Throwable) {
            throw Errors::unauthorized('Token inválido o expirado.');
        }

        if (($claims->iss ?? null) !== $this->issuer) {
            throw Errors::unauthorized('Token inválido o expirado.');
        }

        return [
            'id' => (int) $claims->sub,
            'email' => (string) $claims->email,
            'rol' => (string) $claims->rol,
            'nombre' => (string) $claims->nombre,
        ];
    }
}
