<?php
declare(strict_types=1);

namespace App\Repositories;

use App\Core\Pagination;

interface MovimientoRepositoryInterface
{
    public function paginate(array $filters, Pagination $pagination): array;

    // devuelve [id => producto] y deja las filas bloqueadas hasta que termine la transaccion
    public function lockProductos(array $ids): array;

    public function aplicar(int $productoId, int $stockNuevo, array $movimiento): array;

    public function transaction(callable $fn): mixed;
}
