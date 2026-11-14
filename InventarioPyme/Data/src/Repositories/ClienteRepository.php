<?php
declare(strict_types=1);

namespace App\Repositories;

use App\Models\Cliente;
use Illuminate\Database\Eloquent\Builder;

final class ClienteRepository extends EloquentRepository
{
    protected function model(): string
    {
        return Cliente::class;
    }

    protected function searchable(): array
    {
        return ['cedula', 'nombre_completo', 'email', 'telefono'];
    }

    protected function sortable(): array
    {
        return ['id', 'nombre_completo', 'provincia', 'creado_en'];
    }

    protected function applyFilters(Builder $query, array $filters): void
    {
        if (!empty($filters['provincia'])) {
            $query->where('provincia', (string) $filters['provincia']);
        }
    }
}
