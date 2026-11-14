<?php
declare(strict_types=1);

namespace App\Repositories;

use App\Core\Exceptions\Errors;
use App\Core\Pagination;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\QueryException;

abstract class EloquentRepository implements RepositoryInterface
{
    private const MYSQL_DUPLICATE = 1062;
    private const MYSQL_FK_PARENT = 1451;
    private const MYSQL_FK_CHILD = 1452;

    abstract protected function model(): string;

    protected function searchable(): array
    {
        return [];
    }

    protected function sortable(): array
    {
        return ['id'];
    }

    protected function relations(): array
    {
        return [];
    }

    protected function applyFilters(Builder $query, array $filters): void
    {
    }

    public function paginate(array $filters, Pagination $pagination): array
    {
        $query = $this->query();

        $search = trim((string) ($filters['search'] ?? ''));
        if ($search !== '' && $this->searchable() !== []) {
            $query->where(function (Builder $q) use ($search): void {
                foreach ($this->searchable() as $column) {
                    $q->orWhere($column, 'like', '%' . $search . '%');
                }
            });
        }

        $this->applyFilters($query, $filters);

        $total = (clone $query)->count();

        $sort = in_array($filters['sort'] ?? null, $this->sortable(), true) ? $filters['sort'] : 'id';
        $order = strtolower((string) ($filters['order'] ?? 'asc')) === 'desc' ? 'desc' : 'asc';

        $items = $query
            ->orderBy($sort, $order)
            ->offset($pagination->offset())
            ->limit($pagination->limit)
            ->get()
            ->toArray();

        return ['items' => $items, 'total' => $total];
    }

    public function findById(int $id): ?array
    {
        return $this->query()->find($id)?->toArray();
    }

    public function create(array $data): array
    {
        $model = $this->guard(fn (): Model => $this->model()::query()->create($data));
        return $this->findById((int) $model->getKey()) ?? $model->toArray();
    }

    public function update(int $id, array $data): array
    {
        $model = $this->model()::query()->find($id);
        if ($model === null) {
            throw Errors::notFound();
        }
        $this->guard(fn (): bool => $model->fill($data)->save());
        return $this->findById($id) ?? $model->toArray();
    }

    public function delete(int $id): void
    {
        $model = $this->model()::query()->find($id);
        if ($model === null) {
            throw Errors::notFound();
        }
        $this->guard(fn (): ?bool => $model->delete());
    }

    public function existsWhere(string $field, mixed $value, ?int $exceptId = null): bool
    {
        $query = $this->model()::query()->where($field, $value);
        if ($exceptId !== null) {
            $query->whereKeyNot($exceptId);
        }
        return $query->exists();
    }

    protected function query(): Builder
    {
        return $this->model()::query()->with($this->relations());
    }

    protected function guard(callable $operation): mixed
    {
        try {
            return $operation();
        } catch (QueryException $e) {
            $code = (int) ($e->errorInfo[1] ?? 0);
            throw match ($code) {
                self::MYSQL_DUPLICATE => Errors::conflict('Ya existe un registro con ese valor único.'),
                self::MYSQL_FK_PARENT => Errors::conflict('No se puede eliminar: tiene registros asociados. Considere desactivarlo.'),
                self::MYSQL_FK_CHILD => Errors::validation([], 'Una de las referencias (id relacionado) no existe.'),
                default => $e,
            };
        }
    }
}
