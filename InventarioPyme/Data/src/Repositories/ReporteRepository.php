<?php
declare(strict_types=1);

namespace App\Repositories;

use Illuminate\Database\Capsule\Manager as DB;

final class ReporteRepository implements ReporteRepositoryInterface
{
    // solo estas expresiones pueden ir en el SQL, el valor viene validado del servicio
    private const PERIODOS = [
        'dia' => "DATE_FORMAT(v.fecha, '%Y-%m-%d')",
        'semana' => "DATE_FORMAT(DATE_SUB(DATE(v.fecha), INTERVAL WEEKDAY(v.fecha) DAY), '%Y-%m-%d')",
        'mes' => "DATE_FORMAT(v.fecha, '%Y-%m')",
    ];

    public function ventasPorPeriodo(string $desde, string $hasta, string $agrupar): array
    {
        $periodo = self::PERIODOS[$agrupar];
        $filas = DB::select(
            "SELECT {$periodo} AS periodo, COUNT(*) AS ventas, SUM(v.total) AS total
             FROM ventas v
             WHERE v.estado <> 'Anulada' AND v.fecha BETWEEN ? AND ?
             GROUP BY periodo
             ORDER BY periodo",
            [$desde . ' 00:00:00', $hasta . ' 23:59:59'],
        );

        return array_map(fn ($f) => [
            'periodo' => $f->periodo,
            'ventas' => (int) $f->ventas,
            'total' => (float) $f->total,
        ], $filas);
    }

    public function masVendidos(string $desde, string $hasta, int $limite): array
    {
        $filas = DB::select(
            "SELECT p.id, p.sku, p.nombre, SUM(d.cantidad) AS unidades, SUM(d.subtotal) AS total
             FROM detalle_ventas d
             JOIN ventas v ON v.id = d.venta_id
             JOIN productos p ON p.id = d.producto_id
             WHERE v.estado <> 'Anulada' AND v.fecha BETWEEN ? AND ?
             GROUP BY p.id, p.sku, p.nombre
             ORDER BY unidades DESC, total DESC
             LIMIT {$limite}",
            [$desde . ' 00:00:00', $hasta . ' 23:59:59'],
        );

        return array_map(fn ($f) => [
            'id' => (int) $f->id,
            'sku' => $f->sku,
            'nombre' => $f->nombre,
            'unidades' => (int) $f->unidades,
            'total' => (float) $f->total,
        ], $filas);
    }

    public function totalesVentas(string $desde, string $hasta): array
    {
        $fila = DB::selectOne(
            "SELECT COUNT(*) AS ventas, COALESCE(SUM(total), 0) AS total
             FROM ventas
             WHERE estado <> 'Anulada' AND fecha BETWEEN ? AND ?",
            [$desde . ' 00:00:00', $hasta . ' 23:59:59'],
        );

        return ['ventas' => (int) $fila->ventas, 'total' => (float) $fila->total];
    }
}
