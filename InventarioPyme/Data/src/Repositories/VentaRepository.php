<?php
declare(strict_types=1);

namespace App\Repositories;

use App\Core\Exceptions\Errors;
use App\Core\Pagination;
use App\Models\Venta;
use Illuminate\Database\Capsule\Manager as DB;
use Illuminate\Database\QueryException;

final class VentaRepository implements VentaRepositoryInterface
{
    private const ESTADOS = ['Pendiente', 'Pagada', 'Anulada'];
    private const ORDEN = ['id', 'fecha', 'total'];

    public function paginate(array $filters, Pagination $pagination): array
    {
        $query = Venta::query()
            ->with(['cliente:id,cedula,nombre_completo', 'usuario:id,nombre_completo'])
            ->withCount('detalles');

        if (in_array($filters['estado'] ?? null, self::ESTADOS, true)) {
            $query->where('estado', $filters['estado']);
        }
        $clienteId = filter_var($filters['cliente_id'] ?? null, FILTER_VALIDATE_INT);
        if ($clienteId) {
            $query->where('cliente_id', $clienteId);
        }
        if (!empty($filters['desde'])) {
            $query->where('fecha', '>=', $filters['desde'] . ' 00:00:00');
        }
        if (!empty($filters['hasta'])) {
            $query->where('fecha', '<=', $filters['hasta'] . ' 23:59:59');
        }
        $buscar = trim((string) ($filters['search'] ?? ''));
        if ($buscar !== '') {
            $query->where(function ($q) use ($buscar): void {
                $q->where('id', ctype_digit($buscar) ? (int) $buscar : 0)
                  ->orWhereHas('cliente', fn ($c) => $c->where('nombre_completo', 'like', "%{$buscar}%")
                      ->orWhere('cedula', 'like', "%{$buscar}%"));
            });
        }

        $total = (clone $query)->count();
        $sort = in_array($filters['sort'] ?? null, self::ORDEN, true) ? $filters['sort'] : 'fecha';
        $order = strtolower((string) ($filters['order'] ?? 'desc')) === 'asc' ? 'asc' : 'desc';

        $items = $query->orderBy($sort, $order)->orderBy('id', $order)
            ->offset($pagination->offset())
            ->limit($pagination->limit)
            ->get()
            ->toArray();

        return ['items' => $items, 'total' => $total];
    }

    public function findById(int $id): ?array
    {
        return Venta::query()
            ->with([
                'cliente:id,cedula,nombre_completo,email,telefono,provincia,direccion',
                'usuario:id,nombre_completo',
                'detalles.producto:id,sku,nombre',
                'envio:id,venta_id,transportista,numero_guia,estado,foto_entrega_url',
            ])
            ->find($id)
            ?->toArray();
    }

    public function guardarVenta(array $venta, array $lineas): int
    {
        try {
            $model = Venta::query()->create($venta);
        } catch (QueryException $e) {
            if ((int) ($e->errorInfo[1] ?? 0) === 1452) {
                throw Errors::validation(['cliente_id' => 'El cliente no existe.']);
            }
            throw $e;
        }
        $model->detalles()->createMany($lineas);
        return (int) $model->getKey();
    }

    public function cambiarEstado(int $id, string $estado): void
    {
        Venta::query()->whereKey($id)->update(['estado' => $estado]);
    }

    public function transaction(callable $fn): mixed
    {
        return DB::connection()->transaction($fn);
    }
}
