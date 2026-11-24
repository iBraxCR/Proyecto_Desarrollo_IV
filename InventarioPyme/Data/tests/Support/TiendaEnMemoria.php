<?php
declare(strict_types=1);

namespace Tests\Support;

use App\Core\Pagination;
use App\Repositories\MovimientoRepositoryInterface;
use App\Repositories\VentaRepositoryInterface;
use Throwable;

// hace de base de datos para probar ventas y kardex sin MySQL
final class TiendaEnMemoria implements VentaRepositoryInterface, MovimientoRepositoryInterface
{
    public array $productos = [];
    public array $ventas = [];
    public array $movimientos = [];

    public function __construct(array $productos = [])
    {
        foreach ($productos as $p) {
            $this->productos[$p['id']] = [
                'sku' => 'SKU-' . $p['id'],
                'nombre' => 'Producto ' . $p['id'],
                'activo' => true,
                ...$p,
            ];
        }
    }

    public function paginate(array $filters, Pagination $pagination): array
    {
        return ['items' => array_values($this->ventas), 'total' => count($this->ventas)];
    }

    public function findById(int $id): ?array
    {
        return $this->ventas[$id] ?? null;
    }

    public function guardarVenta(array $venta, array $lineas): int
    {
        $id = count($this->ventas) + 1;
        $this->ventas[$id] = ['id' => $id, ...$venta, 'detalles' => $lineas];
        return $id;
    }

    public function cambiarEstado(int $id, string $estado): void
    {
        $this->ventas[$id]['estado'] = $estado;
    }

    public function lockProductos(array $ids): array
    {
        return array_intersect_key($this->productos, array_flip($ids));
    }

    public function aplicar(int $productoId, int $stockNuevo, array $movimiento): array
    {
        $this->productos[$productoId]['stock'] = $stockNuevo;
        $mov = ['producto_id' => $productoId, 'stock_resultante' => $stockNuevo, ...$movimiento];
        $this->movimientos[] = $mov;
        return $mov;
    }

    // si algo falla se devuelve todo como estaba, igual que un rollback
    public function transaction(callable $fn): mixed
    {
        $antes = [$this->productos, $this->ventas, $this->movimientos];
        try {
            return $fn();
        } catch (Throwable $e) {
            [$this->productos, $this->ventas, $this->movimientos] = $antes;
            throw $e;
        }
    }
}
