<?php
declare(strict_types=1);

namespace App\Repositories;

use App\Models\Producto;
use Illuminate\Database\Eloquent\Builder;

final class ProductoRepository extends EloquentRepository
{
    protected function model(): string
    {
        return Producto::class;
    }

    protected function searchable(): array
    {
        return ['nombre', 'sku', 'codigo_barras'];
    }

    protected function sortable(): array
    {
        return ['id', 'nombre', 'sku', 'precio_venta', 'stock', 'creado_en'];
    }

    protected function relations(): array
    {
        return ['categoria:id,nombre', 'proveedor:id,nombre'];
    }

    protected function applyFilters(Builder $query, array $filters): void
    {
        foreach (['categoria_id', 'proveedor_id'] as $field) {
            $id = filter_var($filters[$field] ?? null, FILTER_VALIDATE_INT);
            if ($id !== false && $id !== null) {
                $query->where($field, $id);
            }
        }
        if (isset($filters['activo']) && $filters['activo'] !== '') {
            $query->where('activo', filter_var($filters['activo'], FILTER_VALIDATE_BOOL));
        }
        if (filter_var($filters['stock_bajo'] ?? false, FILTER_VALIDATE_BOOL)) {
            $query->whereColumn('stock', '<=', 'stock_minimo');
        }
    }
}
