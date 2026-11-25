<?php
declare(strict_types=1);

namespace App\Services;

use App\Core\Exceptions\Errors;
use App\Repositories\ReporteRepositoryInterface;
use DateTimeImmutable;

final class ReporteService
{
    private const MAX_DIAS = 731;

    public function __construct(private readonly ReporteRepositoryInterface $repo)
    {
    }

    public function ventasPorPeriodo(array $query, ?DateTimeImmutable $hoy = null): array
    {
        [$desde, $hasta] = $this->rango($query, $hoy);
        $agrupar = $query['agrupar'] ?? 'dia';
        if (!in_array($agrupar, ['dia', 'semana', 'mes'], true)) {
            throw Errors::validation(['agrupar' => 'Use dia, semana o mes.']);
        }

        $filas = $this->repo->ventasPorPeriodo($desde, $hasta, $agrupar);

        return [
            'desde' => $desde,
            'hasta' => $hasta,
            'agrupar' => $agrupar,
            'filas' => $filas,
            'total' => round(array_sum(array_column($filas, 'total')), 2),
            'ventas' => array_sum(array_column($filas, 'ventas')),
        ];
    }

    public function masVendidos(array $query, ?DateTimeImmutable $hoy = null): array
    {
        [$desde, $hasta] = $this->rango($query, $hoy);
        $limite = filter_var($query['limite'] ?? 10, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1, 'max_range' => 50]]);
        if ($limite === false) {
            throw Errors::validation(['limite' => 'Debe ser un número entre 1 y 50.']);
        }

        return [
            'desde' => $desde,
            'hasta' => $hasta,
            'filas' => $this->repo->masVendidos($desde, $hasta, $limite),
        ];
    }

    public function resumen(?DateTimeImmutable $hoy = null): array
    {
        $hoy ??= new DateTimeImmutable('today');
        $dia = $hoy->format('Y-m-d');
        $inicioMes = $hoy->modify('first day of this month');
        $mesAnterior = $inicioMes->modify('-1 month');

        return [
            'hoy' => $this->repo->totalesVentas($dia, $dia),
            'mes' => $this->repo->totalesVentas($inicioMes->format('Y-m-d'), $dia),
            'mes_anterior' => $this->repo->totalesVentas(
                $mesAnterior->format('Y-m-d'),
                $mesAnterior->modify('last day of this month')->format('Y-m-d'),
            ),
        ];
    }

    public function envios(array $query, ?DateTimeImmutable $hoy = null): array
    {
        [$desde, $hasta] = $this->rango($query, $hoy);
        $porEstado = $this->repo->enviosPorEstado($desde, $hasta);

        return [
            'desde' => $desde,
            'hasta' => $hasta,
            'por_estado' => $porEstado,
            'por_provincia' => $this->repo->enviosPorProvincia($desde, $hasta),
            'envios' => array_sum(array_column($porEstado, 'envios')),
            'costo' => round(array_sum(array_column($porEstado, 'costo')), 2),
        ];
    }

    // foto del inventario de hoy: cuanto vale y que hay que pedir
    public function inventario(): array
    {
        $categorias = $this->repo->inventarioPorCategoria();
        $stockBajo = array_map(
            fn (array $p) => [...$p, 'faltan' => max(0, $p['stock_minimo'] - $p['stock'])],
            $this->repo->stockBajo(),
        );

        return [
            'categorias' => $categorias,
            'stock_bajo' => $stockBajo,
            'unidades' => array_sum(array_column($categorias, 'unidades')),
            'valor_costo' => round(array_sum(array_column($categorias, 'valor_costo')), 2),
            'valor_venta' => round(array_sum(array_column($categorias, 'valor_venta')), 2),
        ];
    }

    // por defecto los ultimos 30 dias
    private function rango(array $query, ?DateTimeImmutable $hoy): array
    {
        $hoy ??= new DateTimeImmutable('today');
        $hasta = $this->fecha($query['hasta'] ?? null, 'hasta') ?? $hoy;
        $desde = $this->fecha($query['desde'] ?? null, 'desde') ?? $hasta->modify('-29 days');

        if ($desde > $hasta) {
            throw Errors::validation(['desde' => 'La fecha inicial no puede ser mayor a la final.']);
        }
        if ($desde->diff($hasta)->days > self::MAX_DIAS) {
            throw Errors::validation(['desde' => 'El rango máximo es de 2 años.']);
        }

        return [$desde->format('Y-m-d'), $hasta->format('Y-m-d')];
    }

    private function fecha(mixed $valor, string $campo): ?DateTimeImmutable
    {
        if ($valor === null || $valor === '') {
            return null;
        }
        $fecha = DateTimeImmutable::createFromFormat('!Y-m-d', (string) $valor);
        if ($fecha === false || $fecha->format('Y-m-d') !== $valor) {
            throw Errors::validation([$campo => 'Use el formato AAAA-MM-DD.']);
        }
        return $fecha;
    }
}
