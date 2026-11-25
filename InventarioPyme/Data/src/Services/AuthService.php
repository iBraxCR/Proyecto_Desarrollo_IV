<?php
declare(strict_types=1);

namespace App\Services;

use App\Core\Exceptions\Errors;
use App\Core\Validator;
use App\Repositories\IntentosLoginInterface;
use App\Repositories\UsuarioRepositoryInterface;

final class AuthService
{
    // hash falso para que tarde lo mismo aunque el correo no exista
    private const DUMMY_HASH = '$2y$10$abcdefghijklmnopqrstuuJ5Qn0bQ3pX0d8gJ2e8m3sQ5mJ4y5f0a';

    // 5 intentos malos seguidos y queda bloqueado 15 minutos
    public const MAX_INTENTOS = 5;
    public const BLOQUEO_MINUTOS = 15;

    public function __construct(
        private readonly UsuarioRepositoryInterface $usuarios,
        private readonly JwtService $jwt,
        private readonly IntentosLoginInterface $intentos,
    ) {
    }

    public function login(array $input, string $ip = ''): array
    {
        $data = Validator::validate($input, [
            'email' => 'required|email|max:150',
            'password' => 'required|string|max:72',
        ]);
        $email = $data['email'];

        $desde = date('Y-m-d H:i:s', time() - self::BLOQUEO_MINUTOS * 60);
        if ($this->intentos->fallidosDesde($email, $desde) >= self::MAX_INTENTOS) {
            throw Errors::tooManyRequests(
                'Demasiados intentos fallidos. Espere ' . self::BLOQUEO_MINUTOS . ' minutos e intente de nuevo.'
            );
        }

        $user = $this->usuarios->findCredentialsByEmail($email);
        $hash = $user['password_hash'] ?? self::DUMMY_HASH;
        $validPassword = password_verify($data['password'], $hash);

        if ($user === null || !$validPassword) {
            $this->intentos->registrarFallido($email, $ip);
            throw Errors::unauthorized('Correo o contraseña incorrectos.');
        }
        if (!$user['activo']) {
            throw Errors::forbidden('El usuario está desactivado.');
        }

        $this->intentos->limpiar($email);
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

    // cada quien cambia su propia clave, pidiendo la actual
    public function cambiarPassword(int $userId, array $input): void
    {
        $data = Validator::validate($input, [
            'actual' => 'required|string|max:72',
            'nueva' => 'required|string|min:8|max:72',
        ]);
        if ($data['actual'] === $data['nueva']) {
            throw Errors::validation(['nueva' => 'La nueva contraseña debe ser distinta a la actual.']);
        }

        $perfil = $this->profile($userId);
        $user = $this->usuarios->findCredentialsByEmail((string) $perfil['email']);
        if ($user === null || !password_verify($data['actual'], $user['password_hash'])) {
            throw Errors::validation(['actual' => 'La contraseña actual no es correcta.']);
        }

        $this->usuarios->update($userId, ['password_hash' => password_hash($data['nueva'], PASSWORD_BCRYPT)]);
    }
}
