<?php
declare(strict_types=1);

namespace App\Repositories;

interface EnvioRepositoryInterface extends RepositoryInterface
{
    // datos minimos de la venta para validar el envio: id, estado y cliente
    public function venta(int $ventaId): ?array;

    // nombre del archivo de la foto guardada (o null)
    public function archivoFoto(int $id): ?string;
}
