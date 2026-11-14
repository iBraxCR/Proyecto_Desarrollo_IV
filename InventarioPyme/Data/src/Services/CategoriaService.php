<?php
declare(strict_types=1);

namespace App\Services;

final class CategoriaService extends CrudService
{
    protected function entityName(): string
    {
        return 'Categoría';
    }

    protected function rules(bool $isUpdate): array
    {
        return [
            'nombre' => 'required|string|min:2|max:80',
            'descripcion' => 'nullable|string|max:255',
        ];
    }

    protected function uniqueFields(): array
    {
        return ['nombre' => 'Ya existe una categoría con ese nombre.'];
    }
}
