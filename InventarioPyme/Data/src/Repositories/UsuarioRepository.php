<?php
declare(strict_types=1);

namespace App\Repositories;

use App\Models\Rol;
use App\Models\Usuario;
use Illuminate\Database\Eloquent\Builder;

final class UsuarioRepository extends EloquentRepository implements UsuarioRepositoryInterface
{
    protected function model(): string
    {
        return Usuario::class;
    }

    protected function searchable(): array
    {
        return ['nombre_completo', 'email'];
    }

    protected function sortable(): array
    {
        return ['id', 'nombre_completo', 'email', 'creado_en', 'ultimo_acceso'];
    }

    protected function relations(): array
    {
        return ['rol:id,nombre'];
    }

    protected function applyFilters(Builder $query, array $filters): void
    {
        $rolId = filter_var($filters['rol_id'] ?? null, FILTER_VALIDATE_INT);
        if ($rolId !== false && $rolId !== null) {
            $query->where('rol_id', $rolId);
        }
    }

    public function findCredentialsByEmail(string $email): ?array
    {
        $user = Usuario::query()->with('rol:id,nombre')->where('email', $email)->first();
        if ($user === null) {
            return null;
        }
        return [...$user->toArray(), 'password_hash' => $user->password_hash];
    }

    public function touchLastLogin(int $id): void
    {
        Usuario::query()->whereKey($id)->update(['ultimo_acceso' => date('Y-m-d H:i:s')]);
    }

    public function roleExists(int $rolId): bool
    {
        return Rol::query()->whereKey($rolId)->exists();
    }

    public function listRoles(): array
    {
        return Rol::query()->orderBy('id')->get()->toArray();
    }
}
