<?php
declare(strict_types=1);

namespace Tests\Support;

use App\Core\FotoStorage;
use App\Repositories\EnvioRepositoryInterface;

final class EnviosEnMemoria extends InMemoryRepository implements EnvioRepositoryInterface
{
    // ventas que "existen" para poder crear envios
    public function __construct(public array $ventas = [])
    {
        parent::__construct();
    }

    public function venta(int $ventaId): ?array
    {
        return $this->ventas[$ventaId] ?? null;
    }

    public function archivoFoto(int $id): ?string
    {
        return $this->rows[$id]['foto_entrega_url'] ?? null;
    }
}
