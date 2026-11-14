<?php
declare(strict_types=1);

namespace App\Repositories;

use App\Models\Categoria;
use Illuminate\Database\Eloquent\Builder;

final class CategoriaRepository extends EloquentRepository
{
    protected function model(): string
    {
        return Categoria::class;
    }

    protected function searchable(): array
    {
        return ['nombre', 'descripcion'];
    }

    protected function sortable(): array
    {
        return ['id', 'nombre'];
    }

    protected function query(): Builder
    {
        return parent::query()->withCount('productos');
    }
}
