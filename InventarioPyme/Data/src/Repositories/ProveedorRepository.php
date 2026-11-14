<?php
declare(strict_types=1);

namespace App\Repositories;

use App\Models\Proveedor;
use Illuminate\Database\Eloquent\Builder;

final class ProveedorRepository extends EloquentRepository
{
    protected function model(): string
    {
        return Proveedor::class;
    }

    protected function searchable(): array
    {
        return ['nombre', 'cedula_juridica', 'contacto', 'email'];
    }

    protected function sortable(): array
    {
        return ['id', 'nombre'];
    }

    protected function applyFilters(Builder $query, array $filters): void
    {
        if (isset($filters['activo']) && $filters['activo'] !== '') {
            $query->where('activo', filter_var($filters['activo'], FILTER_VALIDATE_BOOL));
        }
    }
}
