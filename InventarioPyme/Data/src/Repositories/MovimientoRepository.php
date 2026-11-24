<?php
declare(strict_types=1);

namespace App\Repositories;

use App\Core\Pagination;
use App\Models\MovimientoInventario;
use App\Models\Producto;
use Illuminate\Database\Capsule\Manager as DB;

final class MovimientoRepository implements MovimientoRepositoryInterface
{
    private const TIPOS = ['Entrada', 'Salida', 'Ajuste'];

    public function paginate(array $filters, Pagination $pagination): array
    {
        $query = MovimientoInventario::query()
            ->with(['producto:id,sku,nombre', 'usuario:id,nombre_completo']);

        $productoId = filter_var($filters['producto_id'] ?? null, FILTER_VALIDATE_INT);
        if ($productoId) {
            $query->where('producto_id', $productoId);
        }
        if (in_array($filters['tipo'] ?? null, self::TIPOS, true)) {
            $query->where('tipo', $filters['tipo']);
        }
        if (!empty($filters['desde'])) {
            $query->where('fecha', '>=', $filters['desde'] . ' 00:00:00');
        }
        if (!empty($filters['hasta'])) {
            $query->where('fecha', '<=', $filters['hasta'] . ' 23:59:59');
        }

        $total = (clone $query)->count();
        $items = $query->orderByDesc('fecha')->orderByDesc('id')
            ->offset($pagination->offset())
            ->limit($pagination->limit)
            ->get()
            ->toArray();

        return ['items' => $items, 'total' => $total];
    }

    public function lockProductos(array $ids): array
    {
        return Producto::query()
            ->whereIn('id', $ids)
            ->lockForUpdate()
            ->get(['id', 'sku', 'nombre', 'stock', 'precio_venta', 'activo'])
            ->keyBy('id')
            ->toArray();
    }

    public function aplicar(int $productoId, int $stockNuevo, array $movimiento): array
    {
        Producto::query()->whereKey($productoId)->update(['stock' => $stockNuevo]);

        $mov = MovimientoInventario::query()->create([
            ...$movimiento,
            'producto_id' => $productoId,
            'stock_resultante' => $stockNuevo,
            'fecha' => date('Y-m-d H:i:s'),
        ]);

        return $mov->toArray();
    }

    public function transaction(callable $fn): mixed
    {
        return DB::connection()->transaction($fn);
    }
}
