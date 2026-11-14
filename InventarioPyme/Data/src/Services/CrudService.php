<?php
declare(strict_types=1);

namespace App\Services;

use App\Core\Exceptions\ApiException;
use App\Core\Exceptions\Errors;
use App\Core\Pagination;
use App\Core\Validator;
use App\Repositories\RepositoryInterface;

abstract class CrudService
{
    public function __construct(protected readonly RepositoryInterface $repository)
    {
    }

    abstract protected function rules(bool $isUpdate): array;

    abstract protected function entityName(): string;

    protected function uniqueFields(): array
    {
        return [];
    }

    protected function prepare(array $data, ?array $current): array
    {
        return $data;
    }

    public function list(array $query): array
    {
        $pagination = Pagination::fromQuery($query);
        $result = $this->repository->paginate($query, $pagination);

        return ['items' => $result['items'], 'meta' => $pagination->meta($result['total'])];
    }

    public function get(int $id): array
    {
        return $this->repository->findById($id)
            ?? throw Errors::notFound("{$this->entityName()} no encontrado.");
    }

    public function create(array $input): array
    {
        $data = Validator::validate($input, $this->rules(false));
        $this->assertUnique($data, null);

        return $this->repository->create($this->prepare($data, null));
    }

    public function update(int $id, array $input): array
    {
        $current = $this->get($id);
        $data = Validator::validate($input, $this->rules(true), partial: true);
        if ($data === []) {
            throw Errors::badRequest('No se enviaron campos válidos para actualizar.');
        }
        $this->assertUnique($data, $id);

        return $this->repository->update($id, $this->prepare($data, $current));
    }

    public function delete(int $id): void
    {
        $this->get($id);
        $this->repository->delete($id);
    }

    private function assertUnique(array $data, ?int $exceptId): void
    {
        $errors = [];
        foreach ($this->uniqueFields() as $field => $message) {
            if (isset($data[$field]) && $this->repository->existsWhere($field, $data[$field], $exceptId)) {
                $errors[$field] = $message;
            }
        }
        if ($errors !== []) {
            throw new ApiException('Hay datos duplicados.', 409, $errors);
        }
    }
}
