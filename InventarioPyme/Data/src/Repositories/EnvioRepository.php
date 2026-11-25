<?php
declare(strict_types=1);

namespace App\Repositories;

use App\Models\Envio;
use App\Models\Venta;
use Illuminate\Database\Eloquent\Builder;

final class EnvioRepository extends EloquentRepository implements EnvioRepositoryInterface
{
    protected function model(): string
    {
        return Envio::class;
    }

    protected function relations(): array
    {
        return [
            'venta:id,cliente_id,fecha,total,estado',
            'venta.cliente:id,cedula,nombre_completo,telefono',
        ];
    }

    protected function sortable(): array
    {
        return ['id', 'estado', 'provincia', 'fecha_envio', 'fecha_entrega', 'costo'];
    }

    protected function applyFilters(Builder $query, array $filters): void
    {
        foreach (['estado', 'provincia', 'transportista'] as $campo) {
            if (!empty($filters[$campo])) {
                $query->where($campo, (string) $filters[$campo]);
            }
        }
        if (!empty($filters['venta_id'])) {
            $query->where('venta_id', (int) $filters['venta_id']);
        }

        // buscar por guia, direccion, numero de venta o cliente
        $search = trim((string) ($filters['search'] ?? ''));
        if ($search !== '') {
            $like = '%' . $search . '%';
            $query->where(function (Builder $q) use ($search, $like): void {
                $q->where('numero_guia', 'like', $like)
                    ->orWhere('direccion_entrega', 'like', $like)
                    ->orWhereHas('venta.cliente', fn (Builder $c) => $c
                        ->where('nombre_completo', 'like', $like)
                        ->orWhere('cedula', 'like', $like));
                if (ctype_digit($search)) {
                    $q->orWhere('venta_id', (int) $search);
                }
            });
        }
    }

    public function venta(int $ventaId): ?array
    {
        return Venta::query()
            ->with('cliente:id,nombre_completo,provincia,direccion')
            ->find($ventaId, ['id', 'cliente_id', 'estado'])
            ?->toArray();
    }

    public function archivoFoto(int $id): ?string
    {
        return Envio::query()->whereKey($id)->value('foto_entrega_url');
    }
}
