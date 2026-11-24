<?php
declare(strict_types=1);

namespace App\Repositories;

use App\Core\Pagination;

interface VentaRepositoryInterface
{
    public function paginate(array $filters, Pagination $pagination): array;

    public function findById(int $id): ?array;

    public function guardarVenta(array $venta, array $lineas): int;

    public function cambiarEstado(int $id, string $estado): void;

    public function transaction(callable $fn): mixed;
}
