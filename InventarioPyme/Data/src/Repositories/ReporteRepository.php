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

    // los envios se filtran por la fecha de la venta (el envio no tiene fecha de creacion)
    public function enviosPorEstado(string $desde, string $hasta): array
    {
        return $this->enviosAgrupados('e.estado', 'estado', $desde, $hasta);
    }

    public function enviosPorProvincia(string $desde, string $hasta): array
    {
        return $this->enviosAgrupados('e.provincia', 'provincia', $desde, $hasta);
    }

    public function inventarioPorCategoria(): array
    {
        $filas = DB::select(
            "SELECT c.nombre AS categoria, COUNT(p.id) AS productos,
                    COALESCE(SUM(p.stock), 0) AS unidades,
                    COALESCE(SUM(p.stock * p.precio_compra), 0) AS valor_costo,
                    COALESCE(SUM(p.stock * p.precio_venta), 0) AS valor_venta
             FROM categorias c
             LEFT JOIN productos p ON p.categoria_id = c.id AND p.activo = 1
             GROUP BY c.id, c.nombre
             ORDER BY valor_costo DESC, c.nombre"
        );

        return array_map(fn ($f) => [
            'categoria' => $f->categoria,
            'productos' => (int) $f->productos,
            'unidades' => (int) $f->unidades,
            'valor_costo' => (float) $f->valor_costo,
            'valor_venta' => (float) $f->valor_venta,
        ], $filas);
    }

    public function stockBajo(): array
    {
        $filas = DB::select(
            "SELECT p.id, p.sku, p.nombre, c.nombre AS categoria, p.stock, p.stock_minimo
             FROM productos p
             JOIN categorias c ON c.id = p.categoria_id
             WHERE p.activo = 1 AND p.stock <= p.stock_minimo
             ORDER BY (p.stock_minimo - p.stock) DESC, p.nombre"
        );

        return array_map(fn ($f) => [
            'id' => (int) $f->id,
            'sku' => $f->sku,
            'nombre' => $f->nombre,
            'categoria' => $f->categoria,
            'stock' => (int) $f->stock,
            'stock_minimo' => (int) $f->stock_minimo,
        ], $filas);
    }

    // $columna solo puede ser una de las dos de arriba, nunca viene del usuario
    private function enviosAgrupados(string $columna, string $alias, string $desde, string $hasta): array
    {
        $filas = DB::select(
            "SELECT {$columna} AS grupo, COUNT(*) AS envios, COALESCE(SUM(e.costo), 0) AS costo
             FROM envios e
             JOIN ventas v ON v.id = e.venta_id
             WHERE v.fecha BETWEEN ? AND ?
             GROUP BY grupo
             ORDER BY envios DESC, grupo",
            [$desde . ' 00:00:00', $hasta . ' 23:59:59'],
        );

        return array_map(fn ($f) => [
            $alias => $f->grupo,
            'envios' => (int) $f->envios,
            'costo' => (float) $f->costo,
        ], $filas);
    }
}
