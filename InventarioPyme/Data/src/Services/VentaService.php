<?php
declare(strict_types=1);

namespace App\Services;

use App\Core\Exceptions\Errors;
use App\Core\Pagination;
use App\Core\Validator;
use App\Repositories\MovimientoRepositoryInterface;
use App\Repositories\VentaRepositoryInterface;

final class VentaService
{
    public const IVA = 0.13;
    private const MAX_LINEAS = 50;

    public function __construct(
        private readonly VentaRepositoryInterface $ventas,
        private readonly MovimientoRepositoryInterface $inventario,
        private readonly MovimientoService $movimientos,
    ) {
    }

    public function list(array $query): array
    {
        $pagination = Pagination::fromQuery($query);
        $result = $this->ventas->paginate($query, $pagination);

        return ['items' => $result['items'], 'meta' => $pagination->meta($result['total'])];
    }

    public function get(int $id): array
    {
        return $this->ventas->findById($id) ?? throw Errors::notFound('Venta no encontrada.');
    }

    public function crear(array $input, int $usuarioId): array
    {
        $datos = Validator::validate($input, [
            'cliente_id' => 'required|int|min:1',
            'metodo_pago' => 'required|string|in:Efectivo,Tarjeta,SINPE,Transferencia',
            'notas' => 'nullable|string|max:255',
        ]);
        $lineas = $this->leerLineas($input['productos'] ?? null);

        $ventaId = $this->ventas->transaction(function () use ($datos, $lineas, $usuarioId): int {
            $productos = $this->inventario->lockProductos(array_keys($lineas));

            $detalle = [];
            $errores = [];
            foreach ($lineas as $productoId => $cantidad) {
                $p = $productos[$productoId] ?? null;
                if ($p === null || !$p['activo']) {
                    $errores["producto_{$productoId}"] = 'El producto no existe o está inactivo.';
                    continue;
                }
                if ($p['stock'] < $cantidad) {
                    $errores["producto_{$productoId}"] = "Solo hay {$p['stock']} de {$p['nombre']}.";
                    continue;
                }
                $precio = (float) $p['precio_venta'];
                $detalle[] = [
                    'producto_id' => $productoId,
                    'cantidad' => $cantidad,
                    'precio_unitario' => $precio,
                    'subtotal' => round($precio * $cantidad, 2),
                ];
            }
            if ($errores !== []) {
                throw Errors::validation($errores, 'No hay stock suficiente para algunos productos.');
            }

            $subtotal = round(array_sum(array_column($detalle, 'subtotal')), 2);
            $impuesto = round($subtotal * self::IVA, 2);

            $id = $this->ventas->guardarVenta([
                ...$datos,
                'usuario_id' => $usuarioId,
                'estado' => 'Pagada',
                'subtotal' => $subtotal,
                'impuesto' => $impuesto,
                'total' => round($subtotal + $impuesto, 2),
            ], $detalle);

            foreach ($detalle as $linea) {
                $this->movimientos->mover(
                    $productos[$linea['producto_id']],
                    'Salida',
                    $linea['cantidad'],
                    $usuarioId,
                    $id,
                    "Venta #{$id}",
                );
            }

            return $id;
        });

        return $this->get($ventaId);
    }

    public function anular(int $id, int $usuarioId): array
    {
        $venta = $this->get($id);
        if ($venta['estado'] === 'Anulada') {
            throw Errors::conflict('La venta ya estaba anulada.');
        }

        $this->ventas->transaction(function () use ($venta, $usuarioId): void {
            $cantidades = array_column($venta['detalles'], 'cantidad', 'producto_id');
            $productos = $this->inventario->lockProductos(array_keys($cantidades));

            // se devuelve al inventario lo que se habia vendido
            foreach ($cantidades as $productoId => $cantidad) {
                if (isset($productos[$productoId])) {
                    $this->movimientos->mover(
                        $productos[$productoId],
                        'Entrada',
                        (int) $cantidad,
                        $usuarioId,
                        (int) $venta['id'],
                        "Anulación venta #{$venta['id']}",
                    );
                }
            }
            $this->ventas->cambiarEstado((int) $venta['id'], 'Anulada');
        });

        return $this->get($id);
    }

    // junta las lineas por producto: [producto_id => cantidad]
    private function leerLineas(mixed $productos): array
    {
        if (!is_array($productos) || $productos === []) {
            throw Errors::validation(['productos' => 'Agregue al menos un producto.']);
        }
        if (count($productos) > self::MAX_LINEAS) {
            throw Errors::validation(['productos' => 'Máximo ' . self::MAX_LINEAS . ' productos por venta.']);
        }

        $lineas = [];
        foreach ($productos as $linea) {
            $item = Validator::validate(is_array($linea) ? $linea : [], [
                'producto_id' => 'required|int|min:1',
                'cantidad' => 'required|int|min:1|max:10000',
            ]);
            $lineas[$item['producto_id']] = ($lineas[$item['producto_id']] ?? 0) + $item['cantidad'];
        }

        return $lineas;
    }
}
