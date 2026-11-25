<?php
declare(strict_types=1);

namespace App\Repositories;

interface ReporteRepositoryInterface
{
    public function ventasPorPeriodo(string $desde, string $hasta, string $agrupar): array;

    public function masVendidos(string $desde, string $hasta, int $limite): array;

    public function totalesVentas(string $desde, string $hasta): array;

    public function enviosPorEstado(string $desde, string $hasta): array;

    public function enviosPorProvincia(string $desde, string $hasta): array;

    public function inventarioPorCategoria(): array;

    public function stockBajo(): array;
}
