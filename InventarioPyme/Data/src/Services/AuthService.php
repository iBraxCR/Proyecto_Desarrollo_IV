<?php
declare(strict_types=1);

namespace App\Services;

use App\Core\Exceptions\Errors;
use App\Core\Validator;
use App\Repositories\UsuarioRepositoryInterface;

final class AuthService
{
    // hash falso para que tarde lo mismo aunque el correo no exista
    private const DUMMY_HASH = '$2y$10$abcdefghijklmnopqrstuuJ5Qn0bQ3pX0d8gJ2e8m3sQ5mJ4y5f0a';

    public function __construct(
        private readonly UsuarioRepositoryInterface $usuarios,
        private readonly JwtService $jwt,
    ) {
    }

    public function login(array $input): array
    {
        $data = Validator::validate($input, [
            'email' => 'required|email|max:150',
            'password' => 'required|string|max:72',
        ]);

        $user = $this->usuarios->findCredentialsByEmail($data['email']);
        $hash = $user['password_hash'] ?? self::DUMMY_HASH;
        $validPassword = password_verify($data['password'], $hash);

        if ($user === null || !$validPassword) {
            throw Errors::unauthorized('Correo o contraseña incorrectos.');
        }
        if (!$user['activo']) {
            throw Errors::forbidden('El usuario está desactivado.');
        }

        $this->usuarios->touchLastLogin((int) $user['id']);
        unset($user['password_hash']);

        $token = $this->jwt->issue([
            'id' => (int) $user['id'],
            'email' => (string) $user['email'],
            'rol' => (string) ($user['rol']['nombre'] ?? ''),
            'nombre' => (string) $user['nombre_completo'],
        ]);

        return [...$token, 'usuario' => $user];
    }

    public function profile(int $userId): array
    {
        return $this->usuarios->findById($userId)
            ?? throw Errors::unauthorized('La sesión ya no es válida.');
    }
}
