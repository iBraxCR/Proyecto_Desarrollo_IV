<?php
declare(strict_types=1);

namespace App\Repositories;

interface UsuarioRepositoryInterface extends RepositoryInterface
{
    public function findCredentialsByEmail(string $email): ?array;

    public function touchLastLogin(int $id): void;

    public function roleExists(int $rolId): bool;

    public function listRoles(): array;
}
