<?php
declare(strict_types=1);

namespace App\Repositories;

use App\Core\Pagination;

interface RepositoryInterface
{
    public function paginate(array $filters, Pagination $pagination): array;

    public function findById(int $id): ?array;

    public function create(array $data): array;

    public function update(int $id, array $data): array;

    public function delete(int $id): void;

    public function existsWhere(string $field, mixed $value, ?int $exceptId = null): bool;
}
