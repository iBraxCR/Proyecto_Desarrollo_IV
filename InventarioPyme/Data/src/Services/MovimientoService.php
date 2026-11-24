<?php
declare(strict_types=1);

namespace App\Services;

use App\Core\Exceptions\Errors;
use App\Core\Pagination;
use App\Core\Validator;
use App\Repositories\MovimientoRepositoryInterface;

final class MovimientoService
{
    public function __construct(private readonly MovimientoRepositoryInterface $repo)
    {
    }

    public function list(array $query): array
    {
        $pagination = Pagination::fromQuery($query);
        $result = $this->repo->paginate($query, $pagination);

        return ['items' => $result['items'], 'meta' => $pagination->meta($result['total'])];
    }

    public function registrar(array $input, int $usuarioId): array
    {
        $data = Validator::validate($input, [
            'producto_id' => 'required|int|min:1',
            'tipo' => 'required|string|in:Entrada,Salida,Ajuste',
            'cantidad' => 'required|int',
            'motivo' => 'nullable|string|max:255',
        ]);

        // en Ajuste la cantidad puede ser negativa (por ejemplo, producto dañado)
        if ($data['tipo'] !== 'Ajuste' && $data['cantidad'] < 1) {
            throw Errors::validation(['cantidad' => 'Debe ser mayor a 0.']);
        }
        if ($data['cantidad'] === 0) {
            throw Errors::validation(['cantidad' => 'No puede ser 0.']);
        }

        return $this->repo->transaction(function () use ($data, $usuarioId): array {
            $productos = $this->repo->lockProductos([$data['producto_id']]);
            $producto = $productos[$data['producto_id']] ?? null;
            if ($producto === null) {
                throw Errors::validation(['producto_id' => 'El producto no existe.']);
            }

            return $this->mover($producto, $data['tipo'], $data['cantidad'], $usuarioId, null, $data['motivo'] ?? null);
        });
    }

    // se llama dentro de una transaccion y con el producto ya bloqueado
    public function mover(array $producto, string $tipo, int $cantidad, int $usuarioId, ?int $ventaId, ?string $motivo): array
    {
        $cambio = match ($tipo) {
            'Entrada' => $cantidad,
            'Salida' => -$cantidad,
            default => $cantidad,
        };
        $nuevo = (int) $producto['stock'] + $cambio;

        if ($nuevo < 0) {
            throw Errors::validation(
                ['cantidad' => "No hay suficiente stock de {$producto['nombre']} (quedan {$producto['stock']})."],
                'No hay suficiente stock.',
            );
        }

        return $this->repo->aplicar((int) $producto['id'], $nuevo, [
            'usuario_id' => $usuarioId,
            'venta_id' => $ventaId,
            'tipo' => $tipo,
            'cantidad' => $cantidad,
            'motivo' => $motivo,
        ]);
    }
}
