<?php
declare(strict_types=1);

namespace Tests\Support;

use App\Core\Exceptions\Errors;
use App\Core\Pagination;
use App\Repositories\UsuarioRepositoryInterface;

class InMemoryRepository implements UsuarioRepositoryInterface
{
    public array $rows = [];
    private int $nextId = 1;

    public function __construct(array $seed = [], private readonly array $roles = [1 => 'Admin', 2 => 'Vendedor'])
    {
        foreach ($seed as $row) {
            $this->create($row);
        }
    }

    public function paginate(array $filters, Pagination $pagination): array
    {
        $items = array_values($this->rows);
        return [
            'items' => array_slice($items, $pagination->offset(), $pagination->limit),
            'total' => count($items),
        ];
    }

    public function findById(int $id): ?array
    {
        return $this->rows[$id] ?? null;
    }

    public function create(array $data): array
    {
        $id = $this->nextId++;
        $this->rows[$id] = ['id' => $id, ...$data];
        return $this->rows[$id];
    }

    public function update(int $id, array $data): array
    {
        if (!isset($this->rows[$id])) {
            throw Errors::notFound();
        }
        $this->rows[$id] = [...$this->rows[$id], ...$data];
        return $this->rows[$id];
    }

    public function delete(int $id): void
    {
        unset($this->rows[$id]);
    }

    public function existsWhere(string $field, mixed $value, ?int $exceptId = null): bool
    {
        foreach ($this->rows as $id => $row) {
            if ($id !== $exceptId && ($row[$field] ?? null) === $value) {
                return true;
            }
        }
        return false;
    }

    public function findCredentialsByEmail(string $email): ?array
    {
        foreach ($this->rows as $row) {
            if (($row['email'] ?? null) === $email) {
                return [...$row, 'rol' => ['id' => $row['rol_id'], 'nombre' => $this->roles[$row['rol_id']] ?? '']];
            }
        }
        return null;
    }

    public function touchLastLogin(int $id): void
    {
        $this->rows[$id]['ultimo_acceso'] = 'ahora';
    }

    public function roleExists(int $rolId): bool
    {
        return isset($this->roles[$rolId]);
    }

    public function listRoles(): array
    {
        return array_map(fn ($id, $nombre) => ['id' => $id, 'nombre' => $nombre], array_keys($this->roles), $this->roles);
    }
}
